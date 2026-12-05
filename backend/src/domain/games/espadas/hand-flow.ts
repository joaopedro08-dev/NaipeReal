import { widenDeficits } from "../../shared/comeback.js"
import type { RandomSource } from "../../shared/random.js"
import { shuffle } from "../../shared/random.js"
import { deckFor, sortHand } from "./cards.js"
import {
  BAG_LIMIT,
  handSizeFor,
  IDLE_HAND_LIMIT,
  replacePlayer,
  seatAfter,
  withEvents,
} from "./model.js"
import type { EspadasEvent, EspadasGame, HandSummary, PlayerId, TeamHandResult } from "./model.js"
import { bagsAfter, leaderOf, scoresAfter, scoreHand, winnerOf } from "./scoring.js"
import { trickWinner } from "./tricks.js"

type DealtTable = Omit<
  EspadasGame,
  | "handNumber"
  | "dealerId"
  | "handActed"
  | "phase"
  | "currentPlayerId"
  | "trick"
  | "spadesBroken"
  | "played"
  | "pending"
>

export const dealHand = (
  table: DealtTable,
  number: number,
  dealerId: PlayerId,
  random: RandomSource
): EspadasGame => {
  const deck = shuffle(deckFor(table.players.length), random)
  const size = handSizeFor(table.players.length)
  const firstBidder = seatAfter(table.players, dealerId)
  return withEvents(
    {
      ...table,
      players: table.players.map((player, seat) => ({
        ...player,
        hand: sortHand(deck.slice(seat * size, (seat + 1) * size)),
        bid: null,
        tricks: 0,
      })),
      handNumber: number,
      handActed: false,
      dealerId,
      phase: "bidding",
      currentPlayerId: firstBidder,
      trick: [],
      spadesBroken: false,
      played: [],
      pending: null,
    },
    { type: "handDealt", number, dealerId }
  )
}

const teamEvents = (result: TeamHandResult): readonly EspadasEvent[] => {
  const events: EspadasEvent[] = result.nils.map((nil) => ({
    type: "nilResult",
    playerId: nil.playerId,
    made: nil.made,
  }))
  if (result.contract > 0) {
    events.push({
      type: "contractResult",
      team: result.team,
      contract: result.contract,
      tricks: result.contractTricks,
      points: result.contractPoints,
    })
  }
  if (result.newBags > 0) {
    events.push({
      type: "bagsAdded",
      team: result.team,
      count: result.newBags,
      total: result.bags + result.bagPenalties * BAG_LIMIT,
    })
  }
  if (result.bagPenalties > 0) {
    events.push({ type: "bagPenalty", team: result.team, count: result.bagPenalties })
  }
  return events
}

const closeHand = (game: EspadasGame): EspadasGame => {
  const summary: HandSummary = scoreHand(game)
  const scores = scoresAfter(summary)
  const idleHands = game.handActed ? 0 : game.idleHands + 1
  const scored = withEvents(
    {
      ...game,
      scores,
      deficits: widenDeficits(game.deficits, scores),
      bags: bagsAfter(summary),
      lastHand: summary,
      idleHands,
    },
    ...summary.teams.flatMap(teamEvents)
  )
  const winner = winnerOf(scores)
  if (winner !== null) {
    return withEvents(
      { ...scored, pending: null, winnerTeam: winner, endReason: "score" },
      { type: "matchWon", team: winner }
    )
  }
  const leader = idleHands >= IDLE_HAND_LIMIT ? leaderOf(scores) : null
  if (leader === null) return { ...scored, pending: "nextHand" }
  return withEvents(
    { ...scored, pending: null, winnerTeam: leader, endReason: "idle" },
    { type: "tableIdle", hands: idleHands },
    { type: "matchWon", team: leader }
  )
}

export const collectTrick = (game: EspadasGame): EspadasGame => {
  const winnerId = trickWinner(game.trick) as PlayerId
  const winner = game.players.find((player) => player.id === winnerId)
  if (!winner) return game
  const number = game.players.reduce((total, player) => total + player.tricks, 0) + 1
  const collected: EspadasGame = withEvents(
    {
      ...game,
      players: replacePlayer(game.players, { ...winner, tricks: winner.tricks + 1 }),
      trick: [],
      lastTrick: { number, winnerId, plays: game.trick },
      currentPlayerId: winnerId,
      pending: null,
    },
    { type: "trickWon", playerId: winnerId, number }
  )
  return number === handSizeFor(game.players.length) ? closeHand(collected) : collected
}

export const dealNextHand = (game: EspadasGame, random: RandomSource): EspadasGame =>
  dealHand(game, game.handNumber + 1, seatAfter(game.players, game.dealerId), random)

export const advancePending = (game: EspadasGame, random: RandomSource): EspadasGame => {
  if (game.pending === "collect") return collectTrick(game)
  if (game.pending === "nextHand") return dealNextHand(game, random)
  return game
}
