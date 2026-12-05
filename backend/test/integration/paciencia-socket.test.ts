import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import type {
  Ack,
  RoomStateDto as AnyRoomStateDto,
  SeatDto,
} from "../../src/adapters/socket/contract.js"
import type {
  PacienciaHintsDto,
  PacienciaStateDto,
} from "../../src/adapters/socket/games/paciencia/contract.js"
import { startApp } from "../../src/main/app.js"
import type { RunningApp } from "../../src/main/app.js"
import { loadConfig } from "../../src/main/config.js"

type RoomStateDto = Omit<AnyRoomStateDto, "game"> & { readonly game: PacienciaStateDto | null }

const PACIENCIA = "paciencia"
const silentLogger = { info: () => undefined, error: () => undefined }

let app: RunningApp
let url: string
const opened: Socket[] = []
const latest = new WeakMap<Socket, RoomStateDto>()

const connect = async (): Promise<Socket> => {
  const socket = io(url, { transports: ["websocket"], forceNew: true, reconnection: false })
  opened.push(socket)
  socket.on("room:state", (state: RoomStateDto) => latest.set(socket, state))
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

const expectErrorCode = async (pending: Promise<Ack<unknown>>): Promise<string> => {
  const ack = await pending
  if (ack.ok) throw new Error("esperava recusa")
  return ack.error.code
}

const nextState = (socket: Socket, predicate: (state: RoomStateDto) => boolean) =>
  new Promise<RoomStateDto>((resolve) => {
    const current = latest.get(socket)
    if (current && predicate(current)) return resolve(current)
    const listener = (state: RoomStateDto) => {
      if (!predicate(state)) return
      socket.off("room:state", listener)
      resolve(state)
    }
    socket.on("room:state", listener)
  })

const createRoom = async (gameId = PACIENCIA) => {
  const socket = await connect()
  const seat = await expectData(
    request<SeatDto>(socket, "room:create", { nickname: "Ana", gameId })
  )
  return { socket, seat }
}

const startMatch = async () => {
  const room = await createRoom()
  await expectData(request(room.socket, "game:start"))
  const state = await nextState(room.socket, (current) => current.status === "playing")
  return { ...room, state }
}

beforeAll(async () => {
  app = await startApp(
    loadConfig({
      PORT: "0",
      METRICS_PORT: "0",
      LOG_LEVEL: "silent",
      NODE_ENV: "test",
      PUBLIC_URL: "https://naipe-real.test",
      ROOM_CREATIONS_PER_MINUTE: "100000",
      ROOM_JOINS_PER_MINUTE: "100000",
      MAX_CONNECTIONS_PER_IP: "100000",
      MATCH_COUNTDOWN_SECONDS: "0",
      TURN_SECONDS: "1",
      MAX_ROOMS: "1000",
      MAX_ROOMS_PER_IP: "1000",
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

describe("PA-RN-01 sala da Paciência", () => {
  it("não deixa uma segunda pessoa entrar numa sala de Paciência", async () => {
    const { seat } = await createRoom()
    const guest = await connect()
    expect(
      await expectErrorCode(request(guest, "room:join", { code: seat.code, nickname: "Beto" }))
    ).toBe("ROOM_FULL")
  })

  it("desativa o Iniciar quando a sala tem mais gente", async () => {
    const { socket, seat } = await createRoom("rouba-monte")
    const guest = await connect()
    await expectData(request(guest, "room:join", { code: seat.code, nickname: "Beto" }))
    await expectData(request(socket, "room:game", { gameId: PACIENCIA }))
    const lobby = await nextState(socket, (state) => state.gameId === PACIENCIA)
    expect(lobby.canStart).toBe(false)
    expect(lobby.startProblem).toBe("NOT_ENOUGH_PLAYERS")
    expect(await expectErrorCode(request(socket, "game:start"))).toBe("NOT_ENOUGH_PLAYERS")
  })
})

describe("PA-RN-14 partida sem relógio", () => {
  it("não agenda tempo, pausa nem escolha de duração", async () => {
    const { socket } = await createRoom()
    expect(await expectErrorCode(request(socket, "room:turn-duration", { seconds: 15 }))).toBe(
      "GAME_HAS_NO_CLOCK"
    )
    await expectData(request(socket, "game:start"))
    const playing = await nextState(socket, (state) => state.status === "playing")
    expect(playing.turnDurationMs).toBeNull()
    expect(playing.turnDeadlineAt).toBeNull()
    expect(await expectErrorCode(request(socket, "room:pause", { paused: true }))).toBe(
      "GAME_HAS_NO_CLOCK"
    )
  })
})

describe("PA-RF-02 a PA-RF-07 partida pelo socket", () => {
  it("vira o monte, recusa com o motivo e responde dica", async () => {
    const { socket, state } = await startMatch()
    expect(state.game?.stockCount).toBe(24)
    await expectData(request(socket, "game:action", { type: "draw" }))
    const drawn = await nextState(socket, (current) => current.game?.moveCount === 1)
    expect(drawn.game?.wasteTop).not.toBeNull()
    const refused = await request(socket, "game:action", { type: "complete" })
    expect(refused).toMatchObject({
      ok: false,
      error: { message: "Para completar, abra todas as cartas e esvazie o monte." },
    })
    expect(
      await expectErrorCode(request(socket, "game:action", { type: "move", card: "XX", to: 9 }))
    ).toBe("INVALID_PAYLOAD")
    const hints = await expectData(request<PacienciaHintsDto>(socket, "game:hints"))
    expect(hints.kind).toBe(PACIENCIA)
  })

  it("desiste, registra o fim e começa outra na mesma sala", async () => {
    const { socket, state } = await startMatch()
    expect(state.matchEndedAt).toBeNull()
    await expectData(request(socket, "game:action", { type: "giveUp" }))
    const over = await nextState(socket, (current) => current.status === "finished")
    expect(over.matchEndedAt).toEqual(expect.any(Number))
    expect(over.game?.outcome).toBe("gaveUp")
    expect(over.matchWins).toEqual({})
    await expectData(request(socket, "game:start"))
    const again = await nextState(
      socket,
      (current) => current.status === "playing" && current.version > over.version
    )
    expect(again.matchEndedAt).toBeNull()
    expect(again.game?.moveCount).toBe(0)
    expect(again.code).toBe(over.code)
  })
})
