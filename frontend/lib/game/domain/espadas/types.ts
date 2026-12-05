import type { Card, PlayerId, Suit } from "@/lib/game/domain/types"
import type { Comeback } from "@/lib/game/domain/types"

export type TeamIndex = 0 | 1
export type Scores = readonly [number, number]
export type EspadasPhase = "bidding" | "playing"
export type EspadasEndReason = "score" | "abandoned" | "idle"

export type EspadasAction =
  | { readonly type: "bid"; readonly amount: number }
  | { readonly type: "play"; readonly card: Card }

export interface EspadasPlayer {
  readonly id: PlayerId
  readonly nickname: string
  readonly team: TeamIndex
  readonly handSize: number
  readonly bid: number | null
  readonly tricks: number
}

export interface TrickPlay {
  readonly playerId: PlayerId
  readonly card: Card
}

export interface TrickSummary {
  readonly number: number
  readonly winnerId: PlayerId
  readonly plays: readonly TrickPlay[]
}

export interface NilResult {
  readonly playerId: PlayerId
  readonly made: boolean
}

export interface TeamHandResult {
  readonly team: TeamIndex
  readonly contract: number
  readonly contractTricks: number
  readonly nils: readonly NilResult[]
  readonly nilPoints: number
  readonly contractPoints: number
  readonly newBags: number
  readonly bagPenalties: number
  readonly delta: number
  readonly score: number
  readonly bags: number
}

export interface HandPlayerResult {
  readonly playerId: PlayerId
  readonly bid: number
  readonly tricks: number
}

export interface HandSummary {
  readonly number: number
  readonly teams: readonly [TeamHandResult, TeamHandResult]
  readonly players: readonly HandPlayerResult[]
}

export interface EspadasMoves {
  readonly bid: boolean
  readonly play: readonly Card[]
}

export interface EspadasState {
  readonly kind: "espadas"
  readonly viewerTeam: TeamIndex | null
  readonly hand: readonly Card[]
  readonly players: readonly EspadasPlayer[]
  readonly scores: Scores
  readonly bags: Scores
  readonly contracts: Scores
  readonly handNumber: number
  readonly tricksPerHand: number
  readonly dealerId: PlayerId
  readonly phase: EspadasPhase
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

export interface EspadasSuggestion {
  readonly action: EspadasAction
  readonly sentence: string
}

export interface EspadasHints {
  readonly kind: "espadas"
  readonly suggestedBid: number | null
  readonly playable: readonly Card[]
  readonly spadesLeft: number
  readonly spadesBroken: boolean
  readonly nilAtRiskId: PlayerId | null
  readonly suggestions: readonly EspadasSuggestion[]
}
