import type { Card, Suit } from "../../../../domain/cards/card.js"
import type { EspadasAction } from "../../../../domain/games/espadas/actions.js"
import type {
  EspadasEndReason,
  HandSummary,
  Phase,
  PlayerId,
  Scores,
  TeamIndex,
  TrickPlay,
  TrickSummary,
} from "../../../../domain/games/espadas/model.js"
import type {
  EspadasMoves,
  EspadasPublicPlayer,
} from "../../../../domain/games/espadas/player-view.js"
import type { Comeback } from "../../../../domain/shared/comeback.js"

export interface EspadasStateDto {
  readonly kind: "espadas"
  readonly viewerTeam: TeamIndex | null
  readonly hand: readonly Card[]
  readonly players: readonly EspadasPublicPlayer[]
  readonly scores: Scores
  readonly bags: Scores
  readonly contracts: Scores
  readonly handNumber: number
  readonly tricksPerHand: number
  readonly dealerId: PlayerId
  readonly phase: Phase
  readonly currentPlayerId: PlayerId
  readonly leaderId: PlayerId
  readonly trick: readonly TrickPlay[]
  readonly ledSuit: Suit | null
  readonly spadesBroken: boolean
  readonly played: readonly Card[]
  readonly collecting: boolean
  readonly betweenHands: boolean
  readonly moves: EspadasMoves
  readonly lastTrick: TrickSummary | null
  readonly lastHand: HandSummary | null
  readonly winnerTeam: TeamIndex | null
  readonly endReason: EspadasEndReason | null
  readonly comeback: Comeback | null
  readonly turnNumber: number
  readonly history: readonly string[]
}

export interface EspadasSuggestionDto {
  readonly action: EspadasAction
  readonly sentence: string
}

export interface EspadasHintsDto {
  readonly kind: "espadas"
  readonly suggestedBid: number | null
  readonly playable: readonly Card[]
  readonly spadesLeft: number
  readonly spadesBroken: boolean
  readonly nilAtRiskId: PlayerId | null
  readonly suggestions: readonly EspadasSuggestionDto[]
}
