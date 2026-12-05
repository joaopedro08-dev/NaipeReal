import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import type {
  Ack,
  RoomStateDto as AnyRoomStateDto,
  SeatDto,
} from "../../src/adapters/socket/contract.js"
import type {
  EspadasHintsDto,
  EspadasStateDto,
} from "../../src/adapters/socket/games/espadas/contract.js"
import { startApp } from "../../src/main/app.js"
import type { RunningApp } from "../../src/main/app.js"
import { loadConfig } from "../../src/main/config.js"

type RoomStateDto = Omit<AnyRoomStateDto, "game"> & { readonly game: EspadasStateDto | null }

const ESPADAS = "espadas"
const NICKNAMES = ["Ana", "Beto", "Caio", "Duda", "Edu", "Fia"] as const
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

interface Table {
  readonly host: Socket
  readonly sockets: readonly Socket[]
  readonly seats: readonly SeatDto[]
  readonly code: string
}

const createTable = async (count: number): Promise<Table> => {
  const host = await connect()
  const hostSeat = await expectData(
    request<SeatDto>(host, "room:create", { nickname: "Ana", gameId: ESPADAS })
  )
  const sockets: Socket[] = [host]
  const seats: SeatDto[] = [hostSeat]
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

const startTable = async (
  count = 4
): Promise<Table & { readonly states: readonly RoomStateDto[] }> => {
  const table = await createTable(count)
  await expectData(request(table.host, "game:start"))
  const states = await Promise.all(
    table.sockets.map((socket) => nextState(socket, (state) => state.status === "playing"))
  )
  return { ...table, states }
}

const indexOfTurn = (states: readonly RoomStateDto[]): number =>
  states.findIndex((state) => state.game?.currentPlayerId === state.viewerId)

const bidAround = async (table: Table, states: readonly RoomStateDto[], amount: number) => {
  const bidders = table.sockets.length
  let current = indexOfTurn(states)
  for (let bidder = 0; bidder < bidders; bidder++) {
    await expectData(
      request(table.sockets[current] as Socket, "game:action", { type: "bid", amount })
    )
    current = (current + 1) % bidders
  }
  const first = indexOfTurn(states)
  return nextState(table.sockets[first] as Socket, (state) => state.game?.phase === "playing")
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
      TABLE_PAUSE_MS: "0",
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

describe("ES-RF-01 a ES-RF-03 sala do Espadas (AC-01)", () => {
  it("a sala aceita 2, 4 ou 6 jogadores em 2 times", async () => {
    const { host, sockets } = await createTable(3)
    const lobby = latest.get(host) as RoomStateDto
    expect(lobby.gameId).toBe(ESPADAS)
    expect(lobby.canStart).toBe(false)
    expect(lobby.startProblem).toBe("NOT_ENOUGH_PLAYERS")
    expect(await expectErrorCode(request(host, "game:start"))).toBe("NOT_ENOUGH_PLAYERS")

    const fourth = await connect()
    await expectData(request<SeatDto>(fourth, "room:join", { code: lobby.code, nickname: "Duda" }))
    const full = await nextState(host, (state) => state.players.length === 4)
    expect(full.canStart).toBe(true)
    expect(full.teams?.map((team) => team.length)).toEqual([2, 2])

    const [, second] = full.players
    const moved = nextState(host, (state) => state.startProblem === "TEAMS_UNBALANCED")
    await expectData(request(host, "room:team", { playerId: second?.id, team: 0 }))
    await moved
    expect(await expectErrorCode(request(host, "game:start"))).toBe("TEAMS_UNBALANCED")
    expect(sockets).toHaveLength(3)
  })

  it("recusa o sétimo jogador", async () => {
    const { code } = await createTable(6)
    const seventh = await connect()
    expect(await expectErrorCode(request(seventh, "room:join", { code, nickname: "Gil" }))).toBe(
      "ROOM_FULL"
    )
  })

  it.each([
    [2, 13],
    [6, 8],
  ])("com %i jogadores cada um recebe %i cartas e os lances abrem o jogo", async (count, size) => {
    const table = await startTable(count)
    for (const state of table.states) {
      expect(state.game?.hand).toHaveLength(size)
      expect(state.game?.tricksPerHand).toBe(size)
    }
    const playing = await bidAround(table, table.states, 1)
    expect(playing.game?.moves.play.length).toBeGreaterThan(0)
  })

  it("o sorteio de jogos não escolhe o Espadas com 3 jogadores", async () => {
    const host = await connect()
    const seat = await expectData(request<SeatDto>(host, "room:create", { nickname: "Ana" }))
    const guest = await connect()
    await expectData(request<SeatDto>(guest, "room:join", { code: seat.code, nickname: "Beto" }))
    const third = await connect()
    await expectData(request<SeatDto>(third, "room:join", { code: seat.code, nickname: "Caio" }))
    await nextState(host, (state) => state.players.length === 3)
    for (let draw = 0; draw < 12; draw++) {
      await expectData(request(host, "room:random-game"))
      const drawn = await nextState(host, (state) => state.gameId !== ESPADAS)
      expect(drawn.gameId).not.toBe(ESPADAS)
    }
  })
})

describe("ES-RF-06, ES-RF-07 e ES-RNF-02 mãos privadas (AC-11)", () => {
  it("cada jogador recebe 13 cartas e nenhuma carta dos outros", async () => {
    const { states } = await startTable()
    for (const state of states) {
      expect(state.game?.hand).toHaveLength(13)
      expect(state.game?.phase).toBe("bidding")
      expect(state.game?.scores).toEqual([0, 0])
      expect(state.game?.players).toHaveLength(4)
    }
    for (const state of states) {
      const frame = JSON.stringify(state)
      const own = state.game?.hand ?? []
      const foreign = states
        .filter((peer) => peer !== state)
        .flatMap((peer) => peer.game?.hand ?? [])
        .filter((card) => !own.includes(card))
      for (const card of foreign) expect(frame).not.toContain(`"${card}"`)
    }
  })
})

describe("ES-RF-04 e ES-RF-05 lances e cartas pela rede (AC-02)", () => {
  it("só o jogador da vez dá lance, valores inválidos são recusados e todos veem o lance", async () => {
    const table = await startTable()
    const turn = indexOfTurn(table.states)
    const bidder = table.sockets[turn] as Socket
    const idle = table.sockets[(turn + 1) % 4] as Socket
    const first = table.states[turn] as RoomStateDto

    expect(await expectErrorCode(request(idle, "game:action", { type: "bid", amount: 3 }))).toBe(
      "NOT_YOUR_TURN"
    )
    expect(await expectErrorCode(request(bidder, "game:action", { type: "bid", amount: 14 }))).toBe(
      "BID_OUT_OF_RANGE"
    )
    expect(
      await expectErrorCode(
        request(bidder, "game:action", { type: "play", card: first.game?.hand[0] })
      )
    ).toBe("WRONG_PHASE")
    expect(await expectErrorCode(request(bidder, "game:action", { type: "draw" }))).toBe(
      "INVALID_PAYLOAD"
    )

    const seen = nextState(idle, (state) => state.game?.players.some((p) => p.bid === 4) ?? false)
    await expectData(request(bidder, "game:action", { type: "bid", amount: 4 }))
    const state = await seen
    expect(state.game?.history[0]).toBe(`${first.players[turn]?.nickname} deu lance de 4 vazas`)
    expect(state.game?.currentPlayerId).not.toBe(first.game?.currentPlayerId)
  })

  it("depois dos 4 lances joga uma vaza inteira e a mesa recolhe sozinha", async () => {
    const table = await startTable()
    const playing = await bidAround(table, table.states, 3)
    expect(playing.game?.phase).toBe("playing")

    let current = indexOfTurn(
      await Promise.all(
        table.sockets.map((socket) => nextState(socket, (state) => state.game?.phase === "playing"))
      )
    )
    const leader = current
    for (let played = 0; played < 4; played++) {
      const socket = table.sockets[current] as Socket
      const state = await nextState(
        socket,
        (candidate) => candidate.game?.currentPlayerId === candidate.viewerId
      )
      const [card] = state.game?.moves.play ?? []
      expect(card).toBeDefined()
      await expectData(request(socket, "game:action", { type: "play", card }))
      current = (current + 1) % 4
    }

    const collected = await nextState(
      table.sockets[leader] as Socket,
      (state) => (state.game?.lastTrick?.number ?? 0) === 1 && state.game?.trick.length === 0
    )
    expect(collected.game?.lastTrick?.plays).toHaveLength(4)
    expect(collected.game?.players.reduce((total, p) => total + p.tricks, 0)).toBe(1)
    expect(collected.game?.hand).toHaveLength(12)
    expect(collected.game?.history.some((line) => line.includes("ganhou a 1ª vaza"))).toBe(true)
  })

  it("recusa carta que não segue o naipe, com o código do jogo", async () => {
    const table = await startTable()
    const playing = await bidAround(table, table.states, 3)
    const leaderIndex = indexOfTurn(
      await Promise.all(
        table.sockets.map((socket) => nextState(socket, (state) => state.game?.phase === "playing"))
      )
    )
    const leader = table.sockets[leaderIndex] as Socket
    const leaderState = await nextState(
      leader,
      (state) => state.game?.currentPlayerId === state.viewerId
    )
    const [lead] = leaderState.game?.moves.play ?? []
    await expectData(request(leader, "game:action", { type: "play", card: lead }))
    const ledSuit = lead?.slice(-1)

    const next = table.sockets[(leaderIndex + 1) % 4] as Socket
    const nextState_ = await nextState(
      next,
      (state) => state.game?.currentPlayerId === state.viewerId && state.game.trick.length === 1
    )
    const offSuit = nextState_.game?.hand.find((card) => card.slice(-1) !== ledSuit)
    const hasSuit = nextState_.game?.hand.some((card) => card.slice(-1) === ledSuit)
    if (offSuit && hasSuit) {
      expect(
        await expectErrorCode(request(next, "game:action", { type: "play", card: offSuit }))
      ).toBe("MUST_FOLLOW_SUIT")
    }
    expect(playing.game?.phase).toBe("playing")
  })
})

describe("ES-RF-10 dicas só com a própria visão (AC-12)", () => {
  it("entrega sugestão de lance e cartas jogáveis só a quem tem a vez", async () => {
    const table = await startTable()
    const turn = indexOfTurn(table.states)
    const hints = await expectData(
      request<EspadasHintsDto>(table.sockets[turn] as Socket, "game:hints")
    )
    expect(hints.kind).toBe(ESPADAS)
    expect(hints.suggestedBid).toBeGreaterThanOrEqual(0)
    expect(hints.suggestions[0]?.action.type).toBe("bid")
    const idleHints = await expectData(
      request<EspadasHintsDto>(table.sockets[(turn + 1) % 4] as Socket, "game:hints")
    )
    expect(idleHints.suggestions).toEqual([])
  })
})

describe("ES-RF-15 e ES-RNF-10 reconexão", () => {
  it("atualizar a página devolve a mesma mão e o mesmo estado", async () => {
    const table = await startTable()
    const state = table.states[1] as RoomStateDto
    const seat = table.seats[1] as SeatDto
    table.sockets[1]?.disconnect()

    const page = await connect()
    const restored = nextState(page, (candidate) => candidate.status === "playing")
    await expectData(
      request<SeatDto>(page, "room:reconnect", {
        code: seat.code,
        nickname: "Beto",
        reconnectToken: seat.reconnectToken,
      })
    )
    const back = await restored
    expect(back.game?.hand).toEqual(state.game?.hand)
    expect(back.game?.phase).toBe(state.game?.phase)
    expect(back.viewerId).toBe(seat.playerId)
  })
})

describe("ES-RN-18 saída de jogador (AC-13)", () => {
  it("quem sai encerra a partida e a dupla adversária vence", async () => {
    const table = await startTable()
    const leaver = table.states[1] as RoomStateDto
    const leaverTeam = leaver.game?.viewerTeam
    const ended = nextState(table.sockets[0] as Socket, (state) => state.status === "finished")
    await expectData(request(table.sockets[1] as Socket, "room:leave"))
    const finished = await ended
    expect(finished.game?.endReason).toBe("abandoned")
    expect(finished.game?.winnerTeam).toBe(leaverTeam === 0 ? 1 : 0)
  })
})
