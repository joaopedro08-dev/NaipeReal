import type { Card, Suit } from "../../cards/card.js"
import type { PlayerId } from "../../shared/seat.js"

export type { PlayerId }

export const MAU_MAU_ID = "mau-mau"
export const PLAYER_COUNTS = [2, 3, 4, 5] as const
export const MIN_PLAYERS = 2
export const HAND_SIZE = 5
export const MAU_PENALTY = 2
export const SEVEN_PENALTY = 2
export const TURN_DURATION_MS = 30_000
export const EVENT_LOG_LIMIT = 200

export type PlayerStatus = "playing" | "left"

export interface MauMauPlayer {
  readonly id: PlayerId
  readonly hand: readonly Card[]
  readonly status: PlayerStatus
}

export type TurnStage = "start" | "drawn"

export interface MauMauTurn {
  readonly number: number
  readonly playerId: PlayerId
  readonly stage: TurnStage
  readonly drawn: Card | null
}

export type MauMauEvent =
  | { readonly type: "dealt"; readonly top: Card }
  | { readonly type: "played"; readonly playerId: PlayerId; readonly card: Card }
  | { readonly type: "drew"; readonly playerId: PlayerId; readonly count: number }
  | { readonly type: "passed"; readonly playerId: PlayerId }
  | { readonly type: "skipped"; readonly playerId: PlayerId }
  | { readonly type: "chose"; readonly playerId: PlayerId; readonly suit: Suit }
  | { readonly type: "paidPenalty"; readonly playerId: PlayerId; readonly count: number }
  | { readonly type: "calledMau"; readonly playerId: PlayerId }
  | { readonly type: "forgotMau"; readonly playerId: PlayerId; readonly count: number }
  | { readonly type: "restocked"; readonly count: number }
  | { readonly type: "timedOut"; readonly playerId: PlayerId }
  | { readonly type: "playerLeft"; readonly playerId: PlayerId; readonly returnedCount: number }
  | { readonly type: "won"; readonly playerId: PlayerId }
  | { readonly type: "deadlock"; readonly winnerId: PlayerId | null }

export type MauMauEndReason = "emptied" | "deadlock" | "abandoned"

export interface MauMauGame {
  readonly nicknames: Readonly<Record<PlayerId, string>>
  readonly players: readonly MauMauPlayer[]
  readonly starterId: PlayerId
  readonly stock: readonly Card[]
  readonly discard: readonly Card[]
  readonly suit: Suit
  readonly penalty: number
  readonly skippedId: PlayerId | null
  readonly idleTurns: number
  readonly turn: MauMauTurn
  readonly events: readonly MauMauEvent[]
  readonly endReason: MauMauEndReason | null
  readonly winnerId: PlayerId | null
}

export const isFinished = (game: MauMauGame): boolean => game.endReason !== null

export const isPlaying = (player: MauMauPlayer): boolean => player.status === "playing"

export const findPlayer = (game: MauMauGame, playerId: PlayerId): MauMauPlayer | undefined =>
  game.players.find((player) => player.id === playerId)

export const getPlayer = (game: MauMauGame, playerId: PlayerId): MauMauPlayer => {
  const player = findPlayer(game, playerId)
  if (!player) throw new Error(`Unknown player ${playerId}`)
  return player
}

export const playingOf = (game: MauMauGame): readonly MauMauPlayer[] =>
  game.players.filter(isPlaying)

export const replacePlayer = (game: MauMauGame, updated: MauMauPlayer): MauMauGame => ({
  ...game,
  players: game.players.map((player) => (player.id === updated.id ? updated : player)),
})

export const nextPlayingAfter = (game: MauMauGame, playerId: PlayerId): PlayerId => {
  const start = game.players.findIndex((player) => player.id === playerId)
  for (let step = 1; step <= game.players.length; step++) {
    const candidate = game.players[(start + step) % game.players.length] as MauMauPlayer
    if (isPlaying(candidate)) return candidate.id
  }
  return playerId
}

export const withEvents = (game: MauMauGame, ...added: readonly MauMauEvent[]): MauMauGame => ({
  ...game,
  events: [...game.events, ...added].slice(-EVENT_LOG_LIMIT),
})

export const withoutOne = (hand: readonly Card[], card: Card): readonly Card[] | null => {
  const index = hand.indexOf(card)
  return index < 0 ? null : [...hand.slice(0, index), ...hand.slice(index + 1)]
}
