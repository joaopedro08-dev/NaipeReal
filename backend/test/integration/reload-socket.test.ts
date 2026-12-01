import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import type { Ack, RoomStateDto, SeatDto } from "../../src/adapters/socket/contract.js"
import { startApp } from "../../src/main/app.js"
import type { RunningApp } from "../../src/main/app.js"
import { loadConfig } from "../../src/main/config.js"

const silentLogger = { info: () => undefined, error: () => undefined }
const COUNTDOWN_SECONDS = 1

let app: RunningApp
let url: string
const opened: Socket[] = []

const connect = async (): Promise<Socket> => {
  const socket = io(url, { transports: ["websocket"], forceNew: true, reconnection: false })
  opened.push(socket)
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", resolve)
    socket.once("connect_error", reject)
  })
  return socket
}

const request = <T>(socket: Socket, event: string, payload?: unknown): Promise<Ack<T>> =>
  new Promise((resolve) => {
    if (payload === undefined) socket.emit(event, resolve)
    else socket.emit(event, payload, resolve)
  })

const expectData = async <T>(pending: Promise<Ack<T>>): Promise<T> => {
  const ack = await pending
  if (!ack.ok) throw new Error(ack.error.code)
  return ack.data
}

const nextState = (socket: Socket, predicate: (state: RoomStateDto) => boolean = () => true) =>
  new Promise<RoomStateDto>((resolve) => {
    const listener = (state: RoomStateDto) => {
      if (!predicate(state)) return
      socket.off("room:state", listener)
      resolve(state)
    }
    socket.on("room:state", listener)
  })

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const startedLobby = async () => {
  const hostSocket = await connect()
  const host = await expectData(request<SeatDto>(hostSocket, "room:create", { nickname: "Ana" }))
  const guestSocket = await connect()
  const guest = await expectData(
    request<SeatDto>(guestSocket, "room:join", { code: host.code, nickname: "Beto" })
  )
  await expectData(request(hostSocket, "game:start"))
  return { hostSocket, guestSocket, host, guest }
}

const reload = async (seat: SeatDto, nickname: string) => {
  const page = await connect()
  const restored = nextState(page)
  await expectData(
    request<SeatDto>(page, "room:reconnect", {
      code: seat.code,
      nickname,
      reconnectToken: seat.reconnectToken,
    })
  )
  return { page, state: await restored }
}

beforeAll(async () => {
  app = await startApp(
    loadConfig({
      PORT: "0",
      METRICS_PORT: "0",
      LOG_LEVEL: "silent",
      NODE_ENV: "test",
      MATCH_COUNTDOWN_SECONDS: String(COUNTDOWN_SECONDS),
      ROOM_CREATIONS_PER_MINUTE: "100000",
      ROOM_JOINS_PER_MINUTE: "100000",
      MAX_CONNECTIONS_PER_IP: "100000",
    }),
    silentLogger
  )
  url = `http://127.0.0.1:${app.port}`
})

afterEach(() => {
  while (opened.length > 0) opened.pop()?.disconnect()
})

afterAll(async () => {
  await app.stop()
})

describe("RF-06 recarregar a página logo depois de Iniciar", () => {
  it("o anfitrião volta para a mesa em contagem, sem esperar a conexão antiga cair", async () => {
    const { host } = await startedLobby()

    const { state } = await reload(host, "Ana")

    expect(state.status).toBe("playing")
    expect(state.hostId).toBe(host.playerId)
    expect(state.viewerId).toBe(host.playerId)
    expect(state.game).not.toBeNull()
    expect(state.matchStartsAt).toBeGreaterThan(state.serverNow)
  })

  it("o convidado volta com a mesma mão depois que a conexão antiga fecha", async () => {
    const { guestSocket, guest } = await startedLobby()
    const closed = new Promise((resolve) => guestSocket.once("disconnect", resolve))

    const { state } = await reload(guest, "Beto")
    await closed

    expect(state.status).toBe("playing")
    expect(state.viewerId).toBe(guest.playerId)
    expect(state.game).not.toBeNull()
  })

  it("recarregar de novo no meio da contagem e depois dela mantém a partida", async () => {
    const { host } = await startedLobby()

    const first = await reload(host, "Ana")
    first.page.disconnect()
    await wait(100)
    const second = await reload(host, "Ana")
    await wait(COUNTDOWN_SECONDS * 1000 + 200)
    const third = await reload(host, "Ana")

    expect(second.state.status).toBe("playing")
    expect(third.state.status).toBe("playing")
    expect(third.state.matchStartsAt).toBeLessThanOrEqual(third.state.serverNow)
    expect(third.state.players.every((player) => player.connected)).toBe(true)
  })
})
