import type { Card, Suit } from "../../../../domain/cards/card.js"
import type { MauMauAction } from "../../../../domain/games/mau-mau/actions.js"
import type {
  MauMauEndReason,
  PlayerId,
  TurnStage,
} from "../../../../domain/games/mau-mau/model.js"
import type {
  MauMauMoves,
  MauMauPublicPlayer,
} from "../../../../domain/games/mau-mau/player-view.js"

export interface MauMauStateDto {
  readonly kind: "mau-mau"
  readonly hand: readonly Card[]
  readonly drawnCard: Card | null
  readonly players: readonly MauMauPublicPlayer[]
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

export interface MauMauSuggestionDto {
  readonly action: MauMauAction
  readonly sentence: string
}

export interface MauMauHintsDto {
  readonly kind: "mau-mau"
  readonly playable: readonly Card[]
  readonly suit: Suit | null
  readonly lastCardIds: readonly PlayerId[]
  readonly suggestions: readonly MauMauSuggestionDto[]
}
