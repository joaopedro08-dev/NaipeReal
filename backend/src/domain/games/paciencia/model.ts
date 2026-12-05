import type { Card, Suit } from "../../cards/card.js"
import type { PlayerId } from "../../shared/seat.js"

export type { PlayerId }

export const PACIENCIA_ID = "paciencia"
export const PLAYER_COUNTS = [1] as const
export const COLUMN_COUNT = 7
export const CARDS_PER_SUIT = 13
export const KING_VALUE = 13
export const UNDO_LIMIT = 5_000

export interface Column {
  readonly down: readonly Card[]
  readonly up: readonly Card[]
}

export type Foundations = Readonly<Record<Suit, number>>

export interface Layout {
  readonly columns: readonly Column[]
  readonly stock: readonly Card[]
  readonly waste: readonly Card[]
  readonly foundations: Foundations
}

export type Destination = "foundation" | number

export type Outcome = "won" | "gaveUp" | "left"

export interface PacienciaPlayer {
  readonly id: PlayerId
  readonly nickname: string
}

export interface PacienciaGame {
  readonly player: PacienciaPlayer
  readonly layout: Layout
  readonly history: readonly Layout[]
  readonly moveCount: number
  readonly turnNumber: number
  readonly outcome: Outcome | null
}

export const isFinished = (game: PacienciaGame): boolean => game.outcome !== null
