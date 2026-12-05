import { describe, expect, it } from "vitest"
import type { Card } from "../../src/domain/cards/card.js"
import {
  expireEspadas,
  playEspadas,
  removeEspadasPlayer,
} from "../../src/domain/games/espadas/actions.js"
import type { EspadasAction } from "../../src/domain/games/espadas/actions.js"
import { computeEspadasHints } from "../../src/domain/games/espadas/hints.js"
import { handSizeFor, isFinished } from "../../src/domain/games/espadas/model.js"
import type { EspadasGame } from "../../src/domain/games/espadas/model.js"
import { toEspadasView } from "../../src/domain/games/espadas/player-view.js"
import { espadasRules } from "../../src/domain/games/espadas/rules.js"
import { startGame } from "../../src/domain/games/espadas/setup.js"
import type { RandomSource } from "../../src/domain/shared/random.js"
import { allEspadasCards } from "../support/espadas-builder.js"
import { seededRandom, unwrap } from "../support/game-builder.js"
import { SIMULATION_RUNS } from "../support/simulation-config.js"

const MAX_STEPS = 40_000
const SIMULATION_TIMEOUT_MS = 60_000

const FORMATS = [2, 4, 6] as const

const seatsFor = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: `p${index}`,
    nickname: `P${index}`,
    team: index % 2,
  }))

const assertConserved = (game: EspadasGame) => {
  if (isFinished(game) && game.endReason === "abandoned") return
  const cards = allEspadasCards(game)
  const size = handSizeFor(game.players.length)
  expect(cards).toHaveLength(size * game.players.length)
  expect(new Set(cards).size).toBe(cards.length)
  const tricks = game.players.reduce((total, player) => total + player.tricks, 0)
  expect(tricks).toBeLessThanOrEqual(size)
  expect(game.played.length).toBe(tricks * game.players.length + game.trick.length)
}

const decide = (game: EspadasGame, random: RandomSource): EspadasAction => {
  const view = toEspadasView(game, game.currentPlayerId)
  const [best] = computeEspadasHints(view).suggestions
  if (best) return best.action
  if (view.moves.bid) return { type: "bid", amount: random.nextInt(view.tricksPerHand + 1) }
  const card = view.moves.play[random.nextInt(view.moves.play.length)] as Card
  return { type: "play", card }
}

const AFK_SEATS: ReadonlySet<string> = new Set(["p1", "p3"])

const playOut = (seed: number, mode: "bots" | "partlyIdle" | "abandonedTable") => {
  const random = seededRandom(seed)
  const seats = seatsFor(FORMATS[seed % FORMATS.length] as number)
  let game = unwrap(startGame(seats, "p0", random))
  let steps = 0
  while (!isFinished(game) && steps < MAX_STEPS) {
    const automatic = espadasRules.turnOf(game).automatic === true
    const idle =
      mode === "abandonedTable" || (mode === "partlyIdle" && AFK_SEATS.has(game.currentPlayerId))
    if (automatic || idle || random.nextInt(25) === 0) {
      game = expireEspadas(game, random)
    } else if (seed % 7 === 6 && steps === 60) {
      game = removeEspadasPlayer(game, game.currentPlayerId)
    } else {
      game = unwrap(playEspadas(game, game.currentPlayerId, decide(game, random)))
    }
    assertConserved(game)
    steps += 1
  }
  return { game, steps }
}

const seeds = Array.from({ length: SIMULATION_RUNS }, (_, seed) => seed + 1)

describe("simulação de partidas de Espadas (ES-RNF-07, ES-RNF-08)", () => {
  it.each(seeds)(
    "a semente %i termina conservando as cartas dadas",
    (seed) => {
      const { game, steps } = playOut(seed, "bots")
      expect(isFinished(game)).toBe(true)
      expect(steps).toBeLessThan(MAX_STEPS)
      expect(game.winnerTeam).not.toBeNull()
    },
    SIMULATION_TIMEOUT_MS
  )

  it.each(seeds)(
    "a semente %i termina com uma dupla que só dá a jogada automática",
    (seed) => {
      const { game, steps } = playOut(seed, "partlyIdle")
      expect(isFinished(game)).toBe(true)
      expect(steps).toBeLessThan(MAX_STEPS)
    },
    SIMULATION_TIMEOUT_MS
  )

  it.each(seeds)(
    "a semente %i termina quando ninguém joga, pela regra da mesa parada",
    (seed) => {
      const { game, steps } = playOut(seed, "abandonedTable")
      expect(isFinished(game)).toBe(true)
      expect(game.endReason).not.toBe("abandoned")
      expect(steps).toBeLessThan(MAX_STEPS)
    },
    SIMULATION_TIMEOUT_MS
  )

  it("cada mão distribui 13 cartas e fecha com 13 vazas", () => {
    const random = seededRandom(99)
    let game = unwrap(startGame(seatsFor(4), "p0", random))
    let handsClosed = 0
    while (!isFinished(game) && handsClosed < 3) {
      const before = game.handNumber
      game =
        espadasRules.turnOf(game).automatic === true
          ? expireEspadas(game, random)
          : unwrap(playEspadas(game, game.currentPlayerId, decide(game, random)))
      if (game.pending === "nextHand") {
        expect(game.players.reduce((total, player) => total + player.tricks, 0)).toBe(13)
        handsClosed += 1
      }
      expect(game.handNumber).toBeGreaterThanOrEqual(before)
    }
    expect(handsClosed).toBeGreaterThan(0)
  })
})
