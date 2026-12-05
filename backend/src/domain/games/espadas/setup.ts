import { NO_DEFICITS } from "../../shared/comeback.js"
import type { RandomSource } from "../../shared/random.js"
import { err, ok } from "../../shared/result.js"
import type { Result } from "../../shared/result.js"
import type { PlayerId, Seat } from "../../shared/seat.js"
import type { EspadasErrorCode } from "./errors.js"
import { dealHand } from "./hand-flow.js"
import { PLAYER_COUNTS, seatBefore } from "./model.js"
import type { EspadasGame, EspadasPlayer, TeamIndex } from "./model.js"

const isTeam = (team: number | null): team is TeamIndex => team === 0 || team === 1

const alternateSeats = (seats: readonly Seat[]): readonly EspadasPlayer[] | null => {
  if (!seats.every((seat) => isTeam(seat.team))) return null
  const first = seats.filter((seat) => seat.team === 0)
  const second = seats.filter((seat) => seat.team === 1)
  if (first.length !== second.length) return null
  return first.flatMap((seat, position) =>
    [seat, second[position] as Seat].map((member) => ({
      id: member.id,
      team: member.team as TeamIndex,
      hand: [],
      bid: null,
      tricks: 0,
    }))
  )
}

export const startGame = (
  seats: readonly Seat[],
  starterId: PlayerId,
  random: RandomSource
): Result<EspadasGame, EspadasErrorCode> => {
  if (!(PLAYER_COUNTS as readonly number[]).includes(seats.length)) {
    return err("ESPADAS_PLAYER_COUNT")
  }
  const players = alternateSeats(seats)
  if (!players) return err("INVALID_TEAMS")
  if (!players.some((player) => player.id === starterId)) return err("INVALID_TEAMS")
  return ok(
    dealHand(
      {
        nicknames: Object.fromEntries(seats.map((seat) => [seat.id, seat.nickname])),
        players,
        scores: [0, 0],
        deficits: NO_DEFICITS,
        bags: [0, 0],
        idleHands: 0,
        step: 1,
        events: [],
        lastTrick: null,
        lastHand: null,
        winnerTeam: null,
        endReason: null,
      },
      1,
      seatBefore(players, starterId),
      random
    )
  )
}
