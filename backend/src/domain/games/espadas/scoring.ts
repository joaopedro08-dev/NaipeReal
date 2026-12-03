import {
  BAG_LIMIT,
  BAG_PENALTY,
  NIL_POINTS,
  OVERTRICK_POINTS,
  POINTS_PER_TRICK,
  TARGET_SCORE,
  teamMembers,
} from "./model.js"
import type {
  EspadasGame,
  EspadasPlayer,
  HandSummary,
  NilResult,
  Scores,
  TeamHandResult,
  TeamIndex,
} from "./model.js"

const NIL = 0

export const isNil = (player: EspadasPlayer): boolean => player.bid === NIL

export const contractOf = (members: readonly EspadasPlayer[]): number =>
  members.reduce((total, player) => total + (player.bid ?? 0), 0)

const contractTricksOf = (members: readonly EspadasPlayer[]): number =>
  members.filter((player) => !isNil(player)).reduce((total, player) => total + player.tricks, 0)

const failedNilTricksOf = (members: readonly EspadasPlayer[]): number =>
  members.filter(isNil).reduce((total, player) => total + player.tricks, 0)

const contractPointsOf = (contract: number, tricks: number): number => {
  if (contract === 0) return 0
  if (tricks < contract) return -POINTS_PER_TRICK * contract
  return POINTS_PER_TRICK * contract + OVERTRICK_POINTS * (tricks - contract)
}

const overtricksOf = (contract: number, tricks: number): number =>
  contract > 0 && tricks > contract ? tricks - contract : 0

export const scoreTeam = (
  team: TeamIndex,
  members: readonly EspadasPlayer[],
  score: number,
  bags: number
): TeamHandResult => {
  const contract = contractOf(members)
  const contractTricks = contractTricksOf(members)
  const nils: readonly NilResult[] = members
    .filter(isNil)
    .map((player) => ({ playerId: player.id, made: player.tricks === 0 }))
  const nilPoints = nils.reduce((total, nil) => total + (nil.made ? NIL_POINTS : -NIL_POINTS), 0)
  const contractPoints = contractPointsOf(contract, contractTricks)
  const newBags = overtricksOf(contract, contractTricks) + failedNilTricksOf(members)
  const accumulated = bags + newBags
  const bagPenalties = Math.floor(accumulated / BAG_LIMIT)
  const delta = nilPoints + contractPoints - bagPenalties * BAG_PENALTY
  return {
    team,
    contract,
    contractTricks,
    nils,
    nilPoints,
    contractPoints,
    newBags,
    bagPenalties,
    delta,
    score: score + delta,
    bags: accumulated - bagPenalties * BAG_LIMIT,
  }
}

export const scoreHand = (game: EspadasGame): HandSummary => {
  const first = scoreTeam(0, teamMembers(game, 0), game.scores[0], game.bags[0])
  const second = scoreTeam(1, teamMembers(game, 1), game.scores[1], game.bags[1])
  return {
    number: game.handNumber,
    teams: [first, second],
    players: game.players.map((player) => ({
      playerId: player.id,
      bid: player.bid ?? 0,
      tricks: player.tricks,
    })),
  }
}

export const scoresAfter = (summary: HandSummary): Scores => [
  summary.teams[0].score,
  summary.teams[1].score,
]

export const bagsAfter = (summary: HandSummary): Scores => [
  summary.teams[0].bags,
  summary.teams[1].bags,
]

export const winnerOf = (scores: Scores): TeamIndex | null => {
  const [first, second] = scores
  if (first < TARGET_SCORE && second < TARGET_SCORE) return null
  if (first === second) return null
  return first > second ? 0 : 1
}

export const leaderOf = (scores: Scores): TeamIndex | null => {
  const [first, second] = scores
  if (first === second) return null
  return first > second ? 0 : 1
}
