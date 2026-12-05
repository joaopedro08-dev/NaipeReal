import { NO_DEFICITS } from "../../shared/comeback.js"
import type { RandomSource } from "../../shared/random.js"
import { shuffle } from "../../shared/random.js"
import { err, ok } from "../../shared/result.js"
import type { Result } from "../../shared/result.js"
import type { PlayerId, Seat } from "../../shared/seat.js"
import { createTrucoDeck, manilhaOf } from "./cards.js"
import type { TrucoErrorCode } from "./errors.js"
import { appendEvents, HAND_SIZE, PLAYER_COUNTS, playOrderFrom, VARIANTS } from "./model.js"
import type { HandMode, Scores, TeamIndex, TrucoGame, TrucoPlayer, TrucoVariant } from "./model.js"

type DealtTable = Omit<TrucoGame, "hand">

const decidingTeams = (scores: Scores, variant: TrucoVariant): readonly TeamIndex[] =>
  ([0, 1] as const).filter((team) => scores[team] >= VARIANTS[variant].decisionScore)

export const modeFor = (scores: Scores, variant: TrucoVariant = "paulista"): HandMode => {
  const deciding = decidingTeams(scores, variant).length
  if (deciding === 2) return "iron"
  return deciding === 1 ? "eleven" : "normal"
}

export const dealHand = (
  table: DealtTable,
  number: number,
  openerId: PlayerId,
  random: RandomSource
): TrucoGame => {
  const deck = shuffle(createTrucoDeck(), random)
  const players: TrucoPlayer[] = table.players.map((player, seat) => ({
    ...player,
    hand: deck.slice(seat * HAND_SIZE, (seat + 1) * HAND_SIZE),
  }))
  const vira = VARIANTS[table.variant].turnsVira ? (deck[players.length * HAND_SIZE] ?? null) : null
  const mode = modeFor(table.scores, table.variant)
  const [decidingTeam] = mode === "eleven" ? decidingTeams(table.scores, table.variant) : []
  const decider =
    decidingTeam === undefined
      ? null
      : (playOrderFrom(players, openerId).find((player) => player.team === decidingTeam)?.id ??
        null)

  return {
    ...table,
    players,
    hand: {
      number,
      mode,
      vira,
      manilha: vira === null ? null : manilhaOf(vira),
      openerId,
      roundOpenerId: openerId,
      currentPlayerId: openerId,
      table: [],
      rounds: [],
      stake: 1,
      lastRaiserTeam: null,
      request: null,
      elevenDeciderId: decider,
    },
    events: appendEvents(table.events, { type: "handDealt", number, vira, mode }),
  }
}

const isTeam = (team: number | null): team is TeamIndex => team === 0 || team === 1

const alternateSeats = (seats: readonly Seat[]): readonly TrucoPlayer[] | null => {
  if (!seats.every((seat) => isTeam(seat.team))) return null
  const first = seats.filter((seat) => seat.team === 0)
  const second = seats.filter((seat) => seat.team === 1)
  if (first.length !== second.length) return null
  return first.flatMap((seat, position) =>
    [seat, second[position] as Seat].map((member) => ({
      id: member.id,
      team: member.team as TeamIndex,
      hand: [],
    }))
  )
}

export const startGame = (
  seats: readonly Seat[],
  starterId: PlayerId,
  random: RandomSource,
  variant: TrucoVariant = "paulista"
): Result<TrucoGame, TrucoErrorCode> => {
  if (!(PLAYER_COUNTS as readonly number[]).includes(seats.length)) {
    return err("INVALID_PLAYER_COUNT")
  }
  const players = alternateSeats(seats)
  if (!players) return err("INVALID_TEAMS")
  if (!players.some((player) => player.id === starterId)) return err("INVALID_TEAMS")

  const table: DealtTable = {
    variant,
    nicknames: Object.fromEntries(seats.map((seat) => [seat.id, seat.nickname])),
    players,
    scores: [0, 0],
    deficits: NO_DEFICITS,
    step: 1,
    events: [],
    lastHand: null,
    lastRound: null,
    winnerTeam: null,
    endReason: null,
  }
  return ok(dealHand(table, 1, starterId, random))
}
