import { createFullDeck } from "../../cards/card.js"
import type { Card } from "../../cards/card.js"
import { shuffle } from "../../shared/random.js"
import type { RandomSource } from "../../shared/random.js"
import { err, ok } from "../../shared/result.js"
import type { Result } from "../../shared/result.js"
import type { PlayerId, Seat } from "../../shared/seat.js"
import type { PacienciaErrorCode } from "./errors.js"
import { COLUMN_COUNT } from "./model.js"
import type { Column, Layout, PacienciaGame } from "./model.js"

const dealtBefore = (column: number): number => (column * (column + 1)) / 2

export const dealLayout = (deck: readonly Card[]): Layout => {
  const columns = Array.from({ length: COLUMN_COUNT }, (_, index): Column => {
    const pile = deck.slice(dealtBefore(index), dealtBefore(index + 1))
    return { down: pile.slice(0, -1), up: pile.slice(-1) }
  })
  return {
    columns,
    stock: deck.slice(dealtBefore(COLUMN_COUNT)),
    waste: [],
    foundations: { C: 0, D: 0, H: 0, S: 0 },
  }
}

export const startGame = (
  seats: readonly Seat[],
  _starterId: PlayerId,
  random: RandomSource
): Result<PacienciaGame, PacienciaErrorCode> => {
  const [seat] = seats
  if (!seat || seats.length !== 1) return err("PACIENCIA_PLAYER_COUNT")
  return ok({
    player: { id: seat.id, nickname: seat.nickname },
    layout: dealLayout(shuffle(createFullDeck(), random)),
    history: [],
    moveCount: 0,
    turnNumber: 1,
    outcome: null,
  })
}
