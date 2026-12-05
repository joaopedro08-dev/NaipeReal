import { describe, expect, it } from "vitest"
import { collectTrick } from "../../src/domain/games/espadas/hand-flow.js"
import { toEspadasView } from "../../src/domain/games/espadas/player-view.js"
import { advancePending } from "../../src/domain/games/poker/hand-flow.js"
import type { PokerGame } from "../../src/domain/games/poker/model.js"
import { toPokerView } from "../../src/domain/games/poker/player-view.js"
import { toPlayerView } from "../../src/domain/games/rouba-monte/player-view.js"
import { applyTurnAction } from "../../src/domain/games/rouba-monte/turn-actions.js"
import { closeHand } from "../../src/domain/games/truco/hand-flow.js"
import { toTrucoView } from "../../src/domain/games/truco/player-view.js"
import { comebackOf, widenDeficits } from "../../src/domain/shared/comeback.js"
import { buildEspadas } from "../support/espadas-builder.js"
import { buildGame, seededRandom, unwrap } from "../support/game-builder.js"
import { buildPoker } from "../support/poker-builder.js"
import { duel } from "../support/truco-builder.js"

describe("maior virada", () => {
  it("guarda a maior desvantagem de cada time, sem encolher depois", () => {
    const behind = widenDeficits([0, 0], [1, 7])
    expect(behind).toEqual([6, 0])
    expect(widenDeficits(behind, [9, 7])).toEqual([6, 2])
  })

  it("só conta virada quando quem venceu esteve atrás", () => {
    expect(comebackOf([6, 2], 0)).toEqual({ team: 0, deficit: 6 })
    expect(comebackOf([0, 4], 0)).toBeNull()
    expect(comebackOf([6, 2], null)).toBeNull()
  })

  it("o Truco mostra a virada de quem fechou a partida por pontos", () => {
    const random = seededRandom(1)
    const behind = closeHand(duel([], []), 1, 6, "rounds", random)
    expect(toTrucoView(behind, "a").comeback).toBeNull()

    const won = closeHand(behind, 0, 12, "rounds", random)
    expect(won.winnerTeam).toBe(0)
    expect(toTrucoView(won, "a").comeback).toEqual({ team: 0, deficit: 6 })
    expect(toTrucoView({ ...won, endReason: "abandoned" }, "a").comeback).toBeNull()
  })

  it("o Espadas atualiza a desvantagem ao fechar a mão", () => {
    const closing = buildEspadas({
      scores: [0, 200],
      pending: "collect",
      players: {
        p0: { bid: 3, tricks: 3 },
        p1: { bid: 3, tricks: 3 },
        p2: { bid: 3, tricks: 3 },
        p3: { bid: 3, tricks: 3 },
      },
      trick: [
        { playerId: "p0", card: "AS" },
        { playerId: "p1", card: "2C" },
        { playerId: "p2", card: "3C" },
        { playerId: "p3", card: "4C" },
      ],
    })
    const closed = collectTrick(closing)
    expect(closed.deficits).toEqual(widenDeficits([0, 0], closed.scores))
    expect(closed.deficits[0]).toBeGreaterThan(0)

    const finished = { ...closed, winnerTeam: 0 as const, endReason: "score" as const }
    expect(toEspadasView(finished, "p0").comeback).toEqual({ team: 0, deficit: closed.deficits[0] })
    expect(toEspadasView({ ...finished, endReason: "abandoned" }, "p0").comeback).toBeNull()
  })
})

describe("maior roubo do Rouba Monte", () => {
  it("fica com o maior monte levado de uma vez", () => {
    const start = buildGame({
      players: {
        a: { hand: ["5C", "9S"] },
        b: { pile: ["2C", "3C", "5D"] },
        c: { pile: ["9H"] },
      },
    })
    const big = unwrap(applyTurnAction(start, "a", { type: "steal", card: "5C", targetId: "b" }))
    expect(toPlayerView(big, "c").biggestSteal).toEqual({ thief: "A", target: "B", count: 3 })

    const small = unwrap(applyTurnAction(big, "a", { type: "steal", card: "9S", targetId: "c" }))
    expect(small.biggestSteal).toEqual(big.biggestSteal)
  })
})

describe("melhor mão do Poker", () => {
  const atShowdown = (): PokerGame => ({
    ...buildPoker({
      players: {
        a: { hole: ["AS", "AD"], committed: 100 },
        b: { hole: ["KS", "KD"], committed: 100 },
        c: { hole: ["QS", "QD"], committed: 20, status: "folded" },
      },
      deal: { street: "river", board: ["AH", "QH", "7C", "4D", "2S"] },
    }),
    pending: "showdown",
  })

  it("guarda só o que foi mostrado no showdown", () => {
    const shown = advancePending(atShowdown(), seededRandom(1))
    expect(toPokerView(shown, "b").bestHand).toMatchObject({
      nickname: "A",
      handNumber: 1,
      category: "threeOfAKind",
    })
  })

  it("mantém a mão anterior quando a nova não supera", () => {
    const first = advancePending(atShowdown(), seededRandom(1))
    const weaker: PokerGame = { ...atShowdown(), bestHand: first.bestHand }
    const again = advancePending(
      {
        ...weaker,
        deal: { ...weaker.deal, number: 2, board: ["9H", "8H", "7C", "4D", "2S"] },
      },
      seededRandom(2)
    )
    expect(again.bestHand).toEqual(first.bestHand)
  })
})
