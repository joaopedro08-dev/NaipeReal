import type { Card, Suit } from "../../cards/card.js"
import { playableOf } from "./cards.js"
import { findPlayer, isFinished } from "./model.js"
import type {
  MauMauEndReason,
  MauMauEvent,
  MauMauGame,
  PlayerId,
  PlayerStatus,
  TurnStage,
} from "./model.js"

export interface MauMauPublicPlayer {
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

export interface MauMauView {
  readonly viewerId: PlayerId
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
  readonly events: readonly MauMauEvent[]
}

const NO_MOVES: MauMauMoves = { play: [], draw: false, pass: false }

const isOnTurn = (game: MauMauGame, viewerId: PlayerId): boolean =>
  !isFinished(game) &&
  game.turn.playerId === viewerId &&
  findPlayer(game, viewerId)?.status === "playing"

export const mauMauMovesOf = (game: MauMauGame, viewerId: PlayerId): MauMauMoves => {
  if (!isOnTurn(game, viewerId)) return NO_MOVES
  const hand = findPlayer(game, viewerId)?.hand ?? []
  const play = playableOf(game, hand)
  const resting = game.turn.stage === "start"
  return {
    play,
    draw: resting && (game.penalty > 0 || play.length === 0),
    pass: !resting,
  }
}

export const toMauMauView = (game: MauMauGame, viewerId: PlayerId): MauMauView => ({
  viewerId,
  hand: findPlayer(game, viewerId)?.hand ?? [],
  drawnCard: game.turn.playerId === viewerId ? game.turn.drawn : null,
  players: game.players.map((player) => ({
    id: player.id,
    nickname: game.nicknames[player.id] ?? "",
    handSize: player.hand.length,
    status: player.status,
  })),
  discardTop: game.discard.at(-1) as Card,
  suit: game.suit,
  penalty: game.penalty,
  stockSize: game.stock.length,
  discardSize: game.discard.length,
  skippedId: game.skippedId,
  currentPlayerId: game.turn.playerId,
  turnNumber: game.turn.number,
  stage: game.turn.stage,
  moves: mauMauMovesOf(game, viewerId),
  winnerId: game.winnerId,
  endReason: game.endReason,
  events: game.events,
})
