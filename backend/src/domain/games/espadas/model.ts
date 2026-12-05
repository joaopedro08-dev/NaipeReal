import type { Card } from "../../cards/card.js"
import type { PlayerId } from "../../shared/seat.js"
import type { TeamPair } from "../../shared/comeback.js"

export type { PlayerId }

export const ESPADAS_ID = "espadas"
export const PLAYER_COUNTS = [2, 4, 6] as const
export const TEAM_COUNT = 2
export const HAND_SIZE = 13
export const TRIO_TABLE = 6
export const TRIO_HAND_SIZE = 8
export const TARGET_SCORE = 300
export const POINTS_PER_TRICK = 10
export const OVERTRICK_POINTS = 1
export const NIL_POINTS = 100
export const BAG_LIMIT = 10
export const BAG_PENALTY = 100
export const TURN_DURATION_MS = 30_000
export const EVENT_LOG_LIMIT = 200
export const IDLE_HAND_LIMIT = 3

export const handSizeFor = (playerCount: number): number =>
  playerCount === TRIO_TABLE ? TRIO_HAND_SIZE : HAND_SIZE

export type TeamIndex = 0 | 1
export type Scores = readonly [number, number]
export type Phase = "bidding" | "playing"
export type PendingStep = "collect" | "nextHand"
export type EspadasEndReason = "score" | "abandoned" | "idle"

export interface EspadasPlayer {
  readonly id: PlayerId
  readonly team: TeamIndex
  readonly hand: readonly Card[]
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

export type EspadasEvent =
  | { readonly type: "handDealt"; readonly number: number; readonly dealerId: PlayerId }
  | { readonly type: "bid"; readonly playerId: PlayerId; readonly amount: number }
  | { readonly type: "played"; readonly playerId: PlayerId; readonly card: Card }
  | { readonly type: "spadesBroken"; readonly playerId: PlayerId }
  | { readonly type: "trickWon"; readonly playerId: PlayerId; readonly number: number }
  | {
      readonly type: "contractResult"
      readonly team: TeamIndex
      readonly contract: number
      readonly tricks: number
      readonly points: number
    }
  | { readonly type: "nilResult"; readonly playerId: PlayerId; readonly made: boolean }
  | {
      readonly type: "bagsAdded"
      readonly team: TeamIndex
      readonly count: number
      readonly total: number
    }
  | { readonly type: "bagPenalty"; readonly team: TeamIndex; readonly count: number }
  | { readonly type: "timedOut"; readonly playerId: PlayerId }
  | { readonly type: "playerLeft"; readonly playerId: PlayerId }
  | { readonly type: "tableIdle"; readonly hands: number }
  | { readonly type: "matchWon"; readonly team: TeamIndex }

export interface EspadasGame {
  readonly nicknames: Readonly<Record<PlayerId, string>>
  readonly players: readonly EspadasPlayer[]
  readonly scores: Scores
  readonly deficits: TeamPair
  readonly bags: Scores
  readonly handActed: boolean
  readonly idleHands: number
  readonly handNumber: number
  readonly dealerId: PlayerId
  readonly phase: Phase
  readonly currentPlayerId: PlayerId
  readonly trick: readonly TrickPlay[]
  readonly spadesBroken: boolean
  readonly played: readonly Card[]
  readonly pending: PendingStep | null
  readonly step: number
  readonly events: readonly EspadasEvent[]
  readonly lastTrick: TrickSummary | null
  readonly lastHand: HandSummary | null
  readonly winnerTeam: TeamIndex | null
  readonly endReason: EspadasEndReason | null
}

export const otherTeam = (team: TeamIndex): TeamIndex => (team === 0 ? 1 : 0)

export const isFinished = (game: EspadasGame): boolean => game.endReason !== null

export const findPlayer = (game: EspadasGame, playerId: PlayerId): EspadasPlayer | undefined =>
  game.players.find((player) => player.id === playerId)

export const getPlayer = (game: EspadasGame, playerId: PlayerId): EspadasPlayer => {
  const player = findPlayer(game, playerId)
  if (!player) throw new Error(`Unknown player ${playerId}`)
  return player
}

export const seatAfter = (players: readonly EspadasPlayer[], playerId: PlayerId): PlayerId => {
  const index = players.findIndex((player) => player.id === playerId)
  return (players[(index + 1) % players.length] as EspadasPlayer).id
}

export const seatBefore = (players: readonly EspadasPlayer[], playerId: PlayerId): PlayerId => {
  const index = players.findIndex((player) => player.id === playerId)
  return (players[(index + players.length - 1) % players.length] as EspadasPlayer).id
}

export const teamMembers = (game: EspadasGame, team: TeamIndex): readonly EspadasPlayer[] =>
  game.players.filter((player) => player.team === team)

export const replacePlayer = (
  players: readonly EspadasPlayer[],
  updated: EspadasPlayer
): readonly EspadasPlayer[] =>
  players.map((player) => (player.id === updated.id ? updated : player))

export const withEvents = (game: EspadasGame, ...added: readonly EspadasEvent[]): EspadasGame => ({
  ...game,
  events: [...game.events, ...added].slice(-EVENT_LOG_LIMIT),
})
