import { describe, expect, it } from "vitest"
import { createFullDeck } from "../../src/domain/cards/card.js"
import type { PacienciaAction } from "../../src/domain/games/paciencia/actions.js"
import { canComplete, findAdvice, legalTargets } from "../../src/domain/games/paciencia/analysis.js"
import { isRed, valueOf } from "../../src/domain/games/paciencia/cards.js"
import { moveCards } from "../../src/domain/games/paciencia/moves.js"
import type { Layout, PacienciaGame } from "../../src/domain/games/paciencia/model.js"
import { pacienciaRules } from "../../src/domain/games/paciencia/rules.js"
import { seededRandom, unwrap } from "../support/game-builder.js"
import { SIMULATION_RUNS } from "../support/simulation-config.js"

const SEAT = { id: "ana", nickname: "Ana", team: null }
const MAX_STEPS = 3_000
const SEEDS = SIMULATION_RUNS * 5

const cardsInPlay = (layout: Layout): number =>
  layout.columns.reduce((total, column) => total + column.down.length + column.up.length, 0) +
  layout.stock.length +
  layout.waste.length +
  Object.values(layout.foundations).reduce((total, count) => total + count, 0)

const expectSound = (layout: Layout): void => {
  expect(cardsInPlay(layout)).toBe(createFullDeck().length)
  for (const column of layout.columns) {
    if (column.down.length > 0) expect(column.up.length).toBeGreaterThan(0)
    column.up.slice(1).forEach((card, index) => {
      const above = column.up[index]
      if (!above) return
      expect(valueOf(card)).toBe(valueOf(above) - 1)
      expect(isRed(card)).not.toBe(isRed(above))
    })
  }
}

const expectTargetsAccepted = (layout: Layout): void => {
  for (const [card, targets] of Object.entries(legalTargets(layout))) {
    for (const to of targets) {
      expect(moveCards(layout, card as never, to).ok).toBe(true)
    }
  }
}

const nextAction = (game: PacienciaGame): PacienciaAction => {
  if (canComplete(game.layout)) return { type: "complete" }
  const advice = findAdvice(game.layout)
  if (!advice) return { type: "giveUp" }
  return advice.kind === "draw"
    ? { type: "draw" }
    : { type: "move", card: advice.card, to: advice.to }
}

describe("simulação da Paciência", () => {
  it("seguindo as dicas, toda distribuição termina com a mesa íntegra", () => {
    let wins = 0
    for (let seed = 1; seed <= SEEDS; seed++) {
      const random = seededRandom(seed)
      let game = unwrap(pacienciaRules.start([SEAT], SEAT.id, random))
      let steps = 0
      while (!pacienciaRules.isFinished(game) && steps < MAX_STEPS) {
        game = unwrap(pacienciaRules.play(game, SEAT.id, nextAction(game), random))
        if (game.outcome !== "won") expectSound(game.layout)
        steps += 1
      }
      expect(steps, `semente ${seed}`).toBeLessThan(MAX_STEPS)
      if (game.outcome === "won") wins += 1
    }
    expect(wins).toBeGreaterThan(0)
  }, 120_000)

  it("todo destino destacado é aceito pelo motor", () => {
    for (let seed = 1; seed <= SIMULATION_RUNS; seed++) {
      const random = seededRandom(seed)
      let game = unwrap(pacienciaRules.start([SEAT], SEAT.id, random))
      for (let step = 0; step < 120 && !pacienciaRules.isFinished(game); step++) {
        expectTargetsAccepted(game.layout)
        game = unwrap(pacienciaRules.play(game, SEAT.id, nextAction(game), random))
      }
    }
  })

  it("desfazer tudo devolve a distribuição inicial", () => {
    const random = seededRandom(5)
    const first = unwrap(pacienciaRules.start([SEAT], SEAT.id, random))
    let game = first
    for (let step = 0; step < 60; step++) {
      const action = nextAction(game)
      if (action.type !== "move" && action.type !== "draw") break
      game = unwrap(pacienciaRules.play(game, SEAT.id, action, random))
    }
    while (game.history.length > 0) {
      game = unwrap(pacienciaRules.play(game, SEAT.id, { type: "undo" }, random))
    }
    expect(game.layout).toEqual(first.layout)
  })
})
