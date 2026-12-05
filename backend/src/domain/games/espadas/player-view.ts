import type { Card, Suit } from "../../cards/card.js"
import { comebackOf } from "../../shared/comeback.js"
import type { Comeback } from "../../shared/comeback.js"
import { ledSuitOf, legalCards } from "./tricks.js"
import { contractOf } from "./scoring.js"
import { findPlayer, handSizeFor, isFinished, teamMembers } from "./model.js"
import type {
  EspadasEndReason,
  EspadasEvent,
  EspadasGame,
  HandSummary,
  Phase,
  PlayerId,
  Scores,
  TeamIndex,
  TrickPlay,
  TrickSummary,
} from "./model.js"

export interface EspadasPublicPlayer {
  readonly id: PlayerId
  readonly nickname: string
  readonly team: TeamIndex
  readonly handSize: number
  readonly bid: number | null
  readonly tricks: number
}

export interface EspadasMoves {
  readonly bid: boolean
  readonly play: readonly Card[]
}

export interface EspadasView {
  readonly viewerId: PlayerId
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
  readonly events: readonly EspadasEvent[]
}

const NO_MOVES: EspadasMoves = { bid: false, play: [] }

export const movesOf = (game: EspadasGame, viewerId: PlayerId): EspadasMoves => {
  const viewer = findPlayer(game, viewerId)
  if (!viewer || isFinished(game) || game.pending !== null) return NO_MOVES
  if (game.currentPlayerId !== viewerId) return NO_MOVES
  if (game.phase === "bidding") return { bid: true, play: [] }
  return { bid: false, play: legalCards(viewer.hand, game.trick, game.spadesBroken) }
}

export const leaderOf = (game: EspadasGame): PlayerId => {
  const [first] = game.trick
  return first?.playerId ?? game.currentPlayerId
}

const contractsOf = (game: EspadasGame): Scores => [
  contractOf(teamMembers(game, 0)),
  contractOf(teamMembers(game, 1)),
]

export const toEspadasView = (game: EspadasGame, viewerId: PlayerId): EspadasView => {
  const viewer = findPlayer(game, viewerId)
  return {
    viewerId,
    viewerTeam: viewer?.team ?? null,
    hand: viewer?.hand ?? [],
    players: game.players.map((player) => ({
      id: player.id,
      nickname: game.nicknames[player.id] ?? "",
      team: player.team,
      handSize: player.hand.length,
      bid: player.bid,
      tricks: player.tricks,
    })),
    scores: game.scores,
    bags: game.bags,
    contracts: contractsOf(game),
    handNumber: game.handNumber,
    tricksPerHand: handSizeFor(game.players.length),
    dealerId: game.dealerId,
    phase: game.phase,
    currentPlayerId: game.currentPlayerId,
    leaderId: leaderOf(game),
    trick: game.trick,
    ledSuit: ledSuitOf(game.trick),
    spadesBroken: game.spadesBroken,
    played: game.played,
    collecting: game.pending === "collect",
    betweenHands: game.pending === "nextHand",
    moves: movesOf(game, viewerId),
    lastTrick: game.lastTrick,
    lastHand: game.lastHand,
    winnerTeam: game.winnerTeam,
    endReason: game.endReason,
    comeback: game.endReason === "abandoned" ? null : comebackOf(game.deficits, game.winnerTeam),
    turnNumber: game.step,
    events: game.events,
  }
}
