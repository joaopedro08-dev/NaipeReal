import { describe, expect, it } from "vitest"
import { rankOf } from "../../src/domain/cards/card.js"
import type { Card } from "../../src/domain/cards/card.js"
import {
  expireMauMau,
  playMauMau,
  removeMauMauPlayer,
} from "../../src/domain/games/mau-mau/actions.js"
import type { MauMauAction } from "../../src/domain/games/mau-mau/actions.js"
import { computeMauMauHints } from "../../src/domain/games/mau-mau/hints.js"
import { isFinished } from "../../src/domain/games/mau-mau/model.js"
import type { MauMauGame } from "../../src/domain/games/mau-mau/model.js"
import { toMauMauView } from "../../src/domain/games/mau-mau/player-view.js"
import { startGame } from "../../src/domain/games/mau-mau/setup.js"
import type { RandomSource } from "../../src/domain/shared/random.js"
import { seededRandom, unwrap } from "../support/game-builder.js"
import { allMauMauCards } from "../support/mau-mau-builder.js"
import { SIMULATION_RUNS } from "../support/simulation-config.js"

const MAX_STEPS = 4000
const SIMULATION_TIMEOUT_MS = 60_000

const assertConserved = (game: MauMauGame) => {
  const cards = allMauMauCards(game)
  expect(cards).toHaveLength(52)
  expect(new Set(cards).size).toBe(52)
  expect(game.penalty).toBeGreaterThanOrEqual(0)
  expect(game.penalty).toBeLessThanOrEqual(8)
  const gone = game.players.filter((player) => player.status === "left")
  expect(gone.every((player) => player.hand.length === 0)).toBe(true)
}

const decide = (game: MauMauGame, random: RandomSource): MauMauAction => {
  const view = toMauMauView(game, game.turn.playerId)
  const [best] = computeMauMauHints(view).suggestions
  if (best && random.nextInt(5) > 0) return best.action
  const card = view.moves.play[random.nextInt(Math.max(1, view.moves.play.length))] as
    | Card
    | undefined
  if (card) {
    const jack = rankOf(card) === "J"
    return {
      type: "play",
      card,
      ...(jack && view.hand.length > 1 ? { suit: "H" as const } : {}),
      callMau: random.nextInt(2) === 0,
    }
  }
  return view.moves.draw ? { type: "draw" } : { type: "pass" }
}

const seatsFor = (seed: number) =>
  Array.from({ length: 2 + (seed % 4) }, (_, index) => ({
    id: `p${index}`,
    nickname: `P${index}`,
    team: null,
  }))

const playOut = (seed: number, mode: "bots" | "idle") => {
  const random = seededRandom(seed)
  let game = unwrap(startGame(seatsFor(seed), "p0", random))
  let steps = 0
  while (!isFinished(game) && steps < MAX_STEPS) {
    if (mode === "idle" || random.nextInt(30) === 0) {
      game = expireMauMau(game, random)
    } else if (seed % 5 === 4 && steps === 20) {
      game = removeMauMauPlayer(game, game.turn.playerId, random)
    } else {
      game = unwrap(playMauMau(game, game.turn.playerId, decide(game, random), random))
    }
    assertConserved(game)
    steps += 1
  }
  return { game, steps }
}

const seeds = Array.from({ length: SIMULATION_RUNS }, (_, seed) => seed + 1)

describe("simulação de partidas de Mau-Mau (MM-RNF-07, MM-RNF-08)", () => {
  it.each(seeds)(
    "a partida %i com jogadores comuns termina e conserva as 52 cartas",
    (seed) => {
      const { game, steps } = playOut(seed, "bots")
      expect(isFinished(game)).toBe(true)
      expect(steps).toBeLessThan(MAX_STEPS)
      if (game.endReason === "emptied") {
        expect(game.players.find((player) => player.id === game.winnerId)?.hand).toEqual([])
      }
    },
    SIMULATION_TIMEOUT_MS
  )

  it.each(seeds)(
    "a partida %i só com estouros de tempo termina",
    (seed) => {
      const { game, steps } = playOut(seed, "idle")
      expect(isFinished(game)).toBe(true)
      expect(game.endReason).toBe("deadlock")
      expect(steps).toBeLessThan(MAX_STEPS)
    },
    SIMULATION_TIMEOUT_MS
  )
})
