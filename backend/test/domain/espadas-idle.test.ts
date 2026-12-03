import { describe, expect, it } from "vitest"
import { expireEspadas, playEspadas } from "../../src/domain/games/espadas/actions.js"
import { IDLE_HAND_LIMIT, isFinished } from "../../src/domain/games/espadas/model.js"
import type { EspadasGame } from "../../src/domain/games/espadas/model.js"
import { startGame } from "../../src/domain/games/espadas/setup.js"
import { buildEspadas } from "../support/espadas-builder.js"
import { seededRandom, unwrap } from "../support/game-builder.js"

const seats = Array.from({ length: 4 }, (_, index) => ({
  id: `p${index}`,
  nickname: `P${index}`,
  team: index % 2,
}))

const closingTrick = (overrides: Partial<Parameters<typeof buildEspadas>[0]> = {}): EspadasGame =>
  buildEspadas({
    pending: "collect",
    trick: [
      { playerId: "p0", card: "2C" },
      { playerId: "p1", card: "3C" },
      { playerId: "p2", card: "4C" },
      { playerId: "p3", card: "5C" },
    ],
    currentPlayerId: "p3",
    players: {
      p0: { bid: 1, tricks: 4 },
      p1: { bid: 1, tricks: 3 },
      p2: { bid: 1, tricks: 3 },
      p3: { bid: 1, tricks: 2 },
    },
    ...overrides,
  })

describe("ES-RN-20 e ES-RNF-08 mesa parada termina a partida", () => {
  it("conta uma mão parada quando ninguém agiu e zera quando alguém age", () => {
    const random = seededRandom(1)
    const idle = expireEspadas(closingTrick({ handActed: false, idleHands: 1 }), random)
    expect(idle.idleHands).toBe(2)
    const active = expireEspadas(closingTrick({ handActed: true, idleHands: 2 }), random)
    expect(active.idleHands).toBe(0)
  })

  it("uma ação de jogador marca a mão como jogada", () => {
    const random = seededRandom(2)
    let game = unwrap(startGame(seats, "p0", random))
    expect(game.handActed).toBe(false)
    game = expireEspadas(game, random)
    expect(game.handActed).toBe(false)
    game = unwrap(playEspadas(game, game.currentPlayerId, { type: "bid", amount: 2 }))
    expect(game.handActed).toBe(true)
  })

  it("a nova mão começa sem ação de jogador", () => {
    const random = seededRandom(3)
    const next = expireEspadas(expireEspadas(closingTrick({ handActed: true }), random), random)
    expect(next.handNumber).toBe(2)
    expect(next.handActed).toBe(false)
  })

  it("encerra com a dupla de maior placar depois de três mãos paradas", () => {
    const random = seededRandom(4)
    const closed = expireEspadas(
      closingTrick({ handActed: false, idleHands: IDLE_HAND_LIMIT - 1 }),
      random
    )
    expect(isFinished(closed)).toBe(true)
    expect(closed.endReason).toBe("idle")
    expect(closed.winnerTeam).toBe(0)
    expect(closed.events.map((event) => event.type)).toContain("tableIdle")
  })

  it("não encerra antes do limite", () => {
    const random = seededRandom(5)
    const closed = expireEspadas(
      closingTrick({ handActed: false, idleHands: IDLE_HAND_LIMIT - 2 }),
      random
    )
    expect(isFinished(closed)).toBe(false)
    expect(closed.pending).toBe("nextHand")
  })

  it("empatado no limite, a mesa joga mais uma mão", () => {
    const random = seededRandom(6)
    const closed = expireEspadas(
      closingTrick({ handActed: false, idleHands: IDLE_HAND_LIMIT - 1, scores: [-1, 0] }),
      random
    )
    expect(closed.scores).toEqual([24, 24])
    expect(isFinished(closed)).toBe(false)
    expect(closed.pending).toBe("nextHand")
  })

  it("a meta de 300 continua valendo antes da regra da mesa parada", () => {
    const random = seededRandom(7)
    const closed = expireEspadas(
      closingTrick({ handActed: false, idleHands: IDLE_HAND_LIMIT - 1, scores: [290, 0] }),
      random
    )
    expect(closed.endReason).toBe("score")
  })
})
