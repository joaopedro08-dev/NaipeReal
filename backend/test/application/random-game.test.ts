import { describe, expect, it } from "vitest"
import { RandomGame } from "../../src/application/use-cases/random-game.js"
import { RoomSession } from "../../src/application/room-session.js"
import type { GameSettings } from "../../src/application/ports.js"
import type { SessionPorts } from "../../src/application/room-session.js"
import { createGameCatalog } from "../../src/domain/room/game-catalog.js"
import type { GameRules } from "../../src/domain/room/game-rules.js"
import { createRoom, addPlayer } from "../../src/domain/room/room.js"
import { ok } from "../../src/domain/shared/result.js"
import { seededRandom } from "../support/game-builder.js"
import type { Room } from "../../src/domain/room/room.js"

const settings: GameSettings = {
  turnDurationOverrideMs: null,
  pauseOverrideMs: null,
  pauseLimitMs: 300_000,
  matchCountdownMs: 0,
  reconnectGraceMs: 120_000,
  emptyRoomTtlMs: 150_000,
  maxRooms: 10,
}

const rulesOf = (id: string, playerCounts: readonly number[]): GameRules<null, null, never> => ({
  id,
  playerCounts,
  teamCount: null,
  turnDurationMs: 30_000,
  start: () => ok(null),
  play: () => ok(null),
  expireTurn: () => null,
  removePlayer: () => null,
  turnOf: () => ({ number: 1, playerId: "p0" }),
  isFinished: () => false,
})

const ports = (
  random = seededRandom(1),
  room: Room<unknown> | undefined = undefined
): SessionPorts => ({
  rooms: {
    find: () => room,
    save: () => undefined,
    remove: () => undefined,
    all: () => [],
    count: () => 0,
  },
  notifier: { publish: () => undefined, notifyRemoved: () => undefined },
  scheduler: { schedule: () => undefined, cancel: () => undefined },
  clock: { now: () => 0 },
  random,
})

const twoPlayerRoom = (gameId: string, rules: GameRules<null, null, never>): Room => {
  const room = createRoom("ROOM22", gameId, {
    id: "p0",
    nickname: "Ana",
    reconnectToken: "token",
    connected: true,
    disconnectedAt: null,
  })
  const joined = addPlayer(
    room,
    {
      id: "p1",
      nickname: "Beto",
      reconnectToken: "token-2",
      connected: true,
      disconnectedAt: null,
    },
    rules
  )
  if (!joined.ok) throw new Error(joined.error)
  return joined.value
}

describe("sorteio de jogo", () => {
  it("sorteia só entre jogos compatíveis e diferentes do atual", () => {
    const current = rulesOf("current", [2])
    const other = rulesOf("other", [2])
    const incompatible = rulesOf("incompatible", [3])
    const session = new RoomSession(
      createGameCatalog([current, other, incompatible]),
      ports(),
      settings
    )

    for (let attempt = 0; attempt < 20; attempt += 1) {
      expect(session.randomGame(twoPlayerRoom(current.id, current))).toEqual({
        ok: true,
        value: other.id,
      })
    }
  })

  it("recusa quando o jogo atual é o único que aceita a mesa", () => {
    const current = rulesOf("current", [2])
    const incompatible = rulesOf("incompatible", [3])
    const session = new RoomSession(
      createGameCatalog([current, incompatible]),
      ports(),
      settings
    )

    expect(session.randomGame(twoPlayerRoom(current.id, current))).toEqual({
      ok: false,
      error: "NO_OTHER_GAME",
    })
  })

  it("permite sortear o único outro jogo quando o atual não aceita a mesa", () => {
    const stranded = rulesOf("stranded", [3])
    const other = rulesOf("other", [2])
    const session = new RoomSession(createGameCatalog([stranded, other]), ports(), settings)
    const room = { ...twoPlayerRoom(other.id, other), gameId: stranded.id }

    expect(session.randomGame(room)).toEqual({ ok: true, value: other.id })
  })

  it("não troca o jogo da sala quando não há outro para sortear", () => {
    const rules = rulesOf("only", [2])
    const room = twoPlayerRoom(rules.id, rules)
    const saved: Room<unknown>[] = []
    const base = ports(undefined, room)
    const session = new RoomSession(
      createGameCatalog([rules]),
      { ...base, rooms: { ...base.rooms, save: (next) => void saved.push(next) } },
      settings
    )

    expect(new RandomGame(session).execute({ roomCode: "ROOM22", playerId: "p0" })).toEqual({
      ok: false,
      error: "NO_OTHER_GAME",
    })
    expect(saved).toHaveLength(0)
  })

  it("permite o sorteio somente ao anfitrião", () => {
    const rules = rulesOf("compatible", [2])
    const host = createRoom("ROOM22", rules.id, {
      id: "p0",
      nickname: "Ana",
      reconnectToken: "token",
      connected: true,
      disconnectedAt: null,
    })
    const room = addPlayer(host, {
      id: "p1",
      nickname: "Beto",
      reconnectToken: "token-2",
      connected: true,
      disconnectedAt: null,
    }, rules)
    if (!room.ok) throw new Error(room.error)
    const session = new RoomSession(createGameCatalog([rules]), ports(undefined, room.value), settings)
    const randomGame = new RandomGame(session)

    expect(randomGame.execute({ roomCode: "ROOM22", playerId: "p1" })).toEqual({
      ok: false,
      error: "NOT_HOST",
    })
  })
})
