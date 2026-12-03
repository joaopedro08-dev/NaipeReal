import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import type {
  Ack,
  RoomStateDto as AnyRoomStateDto,
  SeatDto,
} from "../../src/adapters/socket/contract.js"
import type {
  MauMauHintsDto,
  MauMauStateDto,
} from "../../src/adapters/socket/games/mau-mau/contract.js"
import { startApp } from "../../src/main/app.js"
import type { RunningApp } from "../../src/main/app.js"
import { loadConfig } from "../../src/main/config.js"

type RoomStateDto = Omit<AnyRoomStateDto, "game"> & { readonly game: MauMauStateDto | null }

const MAU_MAU = "mau-mau"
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

const expectError = async (pending: Promise<Ack<unknown>>) => {
  const ack = await pending
  if (ack.ok) throw new Error("esperava recusa")
  return ack.error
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

const NICKNAMES = ["Ana", "Beto", "Caio", "Duda", "Edu", "Fabi"]

const createTable = async (count: number) => {
  const host = await connect()
  const hostSeat = await expectData(
    request<SeatDto>(host, "room:create", { nickname: "Ana", gameId: MAU_MAU })
  )
  const sockets = [host]
  const seats = [hostSeat]
  for (const nickname of NICKNAMES.slice(1, count)) {
    const socket = await connect()
    seats.push(
      await expectData(request<SeatDto>(socket, "room:join", { code: hostSeat.code, nickname }))
    )
    sockets.push(socket)
  }
  await nextState(host, (state) => state.players.length === count)
  return { host, sockets, seats, code: hostSeat.code }
}

const startTable = async (count: number) => {
  const table = await createTable(count)
  await expectData(request(table.host, "game:start"))
  const states = await Promise.all(
    table.sockets.map((socket) => nextState(socket, (state) => state.status === "playing"))
  )
  const current = states.findIndex((state) => state.game?.currentPlayerId === state.viewerId)
  return { ...table, states, current }
}

beforeAll(async () => {
  const config = loadConfig({
    PORT: "0",
    METRICS_PORT: "0",
    LOG_LEVEL: "silent",
    NODE_ENV: "test",
    PUBLIC_URL: "https://naipe-real.test",
    ROOM_CREATIONS_PER_MINUTE: "100000",
    ROOM_JOINS_PER_MINUTE: "100000",
    MAX_CONNECTIONS_PER_IP: "100000",
    MATCH_COUNTDOWN_SECONDS: "0",
    TABLE_PAUSE_MS: "0",
    MAX_ROOMS: "1000",
    MAX_ROOMS_PER_IP: "1000",
  })
  app = await startApp(config, silentLogger)
  url = `http://127.0.0.1:${app.port}`
})

afterEach(() => {
  while (opened.length > 0) opened.pop()?.disconnect()
})

afterAll(async () => {
  await app.stop()
})

describe("MM-RF-01, MM-RF-02, AC-01 sala do Mau-Mau", () => {
  it("aceita de 2 a 5 jogadores, sem times, com 30 s por vez", async () => {
    const { host, code } = await createTable(5)
    const lobby = latest.get(host) as RoomStateDto
    expect(lobby.gameId).toBe(MAU_MAU)
    expect(lobby.teams).toBeNull()
    expect(lobby.turnDurationMs).toBe(30_000)
    expect(lobby.canStart).toBe(true)
    const sixth = await connect()
    const refusal = await expectError(
      request<SeatDto>(sixth, "room:join", { code, nickname: "Fabi" })
    )
    expect(refusal.code).toBe("ROOM_FULL")
  })

  it("com 1 jogador não deixa começar", async () => {
    const { host } = await createTable(1)
    const lobby = latest.get(host) as RoomStateDto
    expect(lobby.canStart).toBe(false)
    expect(lobby.startProblem).toBe("NOT_ENOUGH_PLAYERS")
    expect((await expectError(request(host, "game:start"))).code).toBe("NOT_ENOUGH_PLAYERS")
  })

  it("entra no sorteio só com 2 a 5 jogadores na sala", async () => {
    const { host } = await createTable(2)
    const seen = new Set<string>()
    for (let attempt = 0; attempt < 60 && !seen.has(MAU_MAU); attempt++) {
      await expectData(request(host, "room:random-game"))
      const state = await nextState(host, () => true)
      seen.add(state.gameId)
    }
    expect(seen.has(MAU_MAU)).toBe(true)
  })
})

describe("MM-RF-03 a MM-RF-06, MM-RNF-02, AC-02, AC-09 partida pelo socket", () => {
  it("distribui 5 cartas, mostra o topo e esconde o monte e as mãos dos outros", async () => {
    const { states } = await startTable(3)
    for (const state of states) {
      const game = state.game as MauMauStateDto
      expect(game.hand).toHaveLength(5)
      expect(game.stockSize).toBe(52 - 15 - 1)
      expect(game.discardSize).toBe(1)
      expect(game.penalty).toBe(0)
      expect(game.history[0]).toMatch(/^O descarte começa com /)
      expect(game.players.map((player) => player.handSize)).toEqual([5, 5, 5])
      const frame = JSON.stringify(state)
      const visible = new Set([...game.hand, game.discardTop])
      const hidden = states
        .filter((peer) => peer !== state)
        .flatMap((peer) => peer.game?.hand ?? [])
        .filter((card) => !visible.has(card))
      for (const card of hidden) expect(frame).not.toContain(`"${card}"`)
      expect(state.game).not.toHaveProperty("stock")
    }
  })

  it("recusa fora da vez, jogada inválida e payload com campo extra", async () => {
    const { sockets, states, current } = await startTable(2)
    const actor = sockets[current] as Socket
    const other = sockets[(current + 1) % 2] as Socket
    const hand = (states[current] as RoomStateDto).game?.hand ?? []
    expect((await expectError(request(other, "game:action", { type: "draw" }))).code).toBe(
      "NOT_YOUR_TURN"
    )
    const foreign = (states[(current + 1) % 2] as RoomStateDto).game?.hand[0]
    const missing = await expectError(
      request(actor, "game:action", { type: "play", card: foreign })
    )
    expect(missing.code).toBe("CARD_NOT_IN_HAND")
    expect(hand.length).toBe(5)
    expect(
      (await expectError(request(actor, "game:action", { type: "draw", extra: 1 }))).code
    ).toBe("INVALID_PAYLOAD")
    expect((await expectError(request(actor, "game:action", { type: "pass" }))).code).toBe(
      "NOTHING_TO_PASS"
    )
  })

  it("joga ou compra e a vez chega aos outros com o histórico em português", async () => {
    const { sockets, states, current } = await startTable(2)
    const actor = sockets[current] as Socket
    const other = sockets[(current + 1) % 2] as Socket
    const game = (states[current] as RoomStateDto).game as MauMauStateDto
    const [playable] = game.moves.play
    if (playable) {
      const jack = playable.startsWith("J")
      await expectData(
        request(actor, "game:action", {
          type: "play",
          card: playable,
          ...(jack ? { suit: "H" } : {}),
          callMau: false,
        })
      )
      const seen = await nextState(other, (state) => state.game?.discardTop === playable)
      expect(seen.game?.history.some((line) => /jogou/.test(line))).toBe(true)
    } else {
      expect(game.moves.draw).toBe(true)
      await expectData(request(actor, "game:action", { type: "draw" }))
      const seen = await nextState(other, (state) =>
        Boolean(state.game?.history.some((line) => /comprou 1 carta$/.test(line)))
      )
      expect(JSON.stringify(seen)).not.toContain('"drawnCard":"')
    }
  })

  it("entrega dicas só a quem está na vez, sem dados dos outros", async () => {
    const { sockets, states, current } = await startTable(3)
    const hints = await expectData(
      request<MauMauHintsDto>(sockets[current] as Socket, "game:hints")
    )
    expect(hints.kind).toBe(MAU_MAU)
    const own = (states[current] as RoomStateDto).game?.moves.play ?? []
    expect(hints.playable).toEqual(own)
    expect(hints.suggestions).toHaveLength(1)
    expect(hints.suggestions[0]?.sentence.length).toBeGreaterThan(10)
  })
})

describe("MM-RF-14, MM-RNF-10 reconexão", () => {
  it("devolve a mesma mão e o mesmo estado da mesa", async () => {
    const { sockets, states, seats } = await startTable(2)
    const before = (states[1] as RoomStateDto).game as MauMauStateDto
    sockets[1]?.disconnect()
    const page = await connect()
    const restored = nextState(page, (state) => state.status === "playing")
    await expectData(
      request<SeatDto>(page, "room:reconnect", {
        code: (seats[1] as SeatDto).code,
        nickname: "Beto",
        reconnectToken: (seats[1] as SeatDto).reconnectToken,
      })
    )
    const state = await restored
    expect(state.game?.hand).toEqual(before.hand)
    expect(state.game?.discardTop).toBe(before.discardTop)
    expect(state.game?.stockSize).toBe(before.stockSize)
  })
})
