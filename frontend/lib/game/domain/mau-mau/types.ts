import type { Card, PlayerId, Suit } from "@/lib/game/domain/types"

export type MauMauAction =
  | {
      readonly type: "play"
      readonly card: Card
      readonly suit?: Suit
      readonly callMau?: boolean
    }
  | { readonly type: "draw" }
  | { readonly type: "pass" }

export type PlayerStatus = "playing" | "left"
export type TurnStage = "start" | "drawn"
export type MauMauEndReason = "emptied" | "deadlock" | "abandoned"

export interface MauMauPlayer {
  readonly id: PlayerId
  readonly nickname: string
  readonly handSize: number
  readonly status: PlayerStatus
}

export interface MauMauMoves {
  readonly play: readonly Card[]
  readonly draw: boolean
  readonly pass: boolean
}

export interface MauMauState {
  readonly kind: "mau-mau"
  readonly hand: readonly Card[]
  readonly drawnCard: Card | null
  readonly players: readonly MauMauPlayer[]
  readonly discardTop: Card
  readonly suit: Suit
  readonly penalty: number
  readonly stockSize: number
  readonly discardSize: number
  readonly skippedId: PlayerId | null
  readonly currentPlayerId: PlayerId
  readonly turnNumber: number
  readonly stage: TurnStage
  readonly moves: MauMauMoves
  readonly winnerId: PlayerId | null
  readonly endReason: MauMauEndReason | null
  readonly history: readonly string[]
}

export interface MauMauSuggestion {
  readonly action: MauMauAction
  readonly sentence: string
}

export interface MauMauHints {
  readonly kind: "mau-mau"
  readonly playable: readonly Card[]
  readonly suit: Suit | null
  readonly lastCardIds: readonly PlayerId[]
  readonly suggestions: readonly MauMauSuggestion[]
}
