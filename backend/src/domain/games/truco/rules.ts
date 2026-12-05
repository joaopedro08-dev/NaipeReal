import type { GameRules } from "../../room/game-rules.js"
import { expireTruco, playsDuringPause, playTruco, removeTrucoPlayer } from "./actions.js"
import type { TrucoAction } from "./actions.js"
import type { TrucoErrorCode } from "./errors.js"
import {
  actorOf,
  isFinished,
  PLAYER_COUNTS,
  TEAM_COUNT,
  TURN_DURATION_MS,
  VARIANTS,
} from "./model.js"
import type { TrucoGame, TrucoVariant } from "./model.js"
import { trucoPauseAfter } from "./pacing.js"
import { startGame } from "./setup.js"

const createTrucoRules = (
  variant: TrucoVariant
): GameRules<TrucoGame, TrucoAction, TrucoErrorCode> => ({
  id: VARIANTS[variant].kind,
  playerCounts: PLAYER_COUNTS,
  teamCount: TEAM_COUNT,
  turnDurationMs: TURN_DURATION_MS,
  start: (seats, starterId, random) => startGame(seats, starterId, random, variant),
  play: playTruco,
  expireTurn: expireTruco,
  removePlayer: removeTrucoPlayer,
  winnerIds: (game) =>
    game.winnerTeam === null
      ? []
      : game.players.filter((player) => player.team === game.winnerTeam).map((player) => player.id),
  turnOf: (game) => ({ number: game.step, playerId: actorOf(game.hand) }),
  isFinished,
  pauseAfter: trucoPauseAfter,
  playsDuringPause,
})

export const trucoRules = createTrucoRules("paulista")

export const trucoMineiroRules = createTrucoRules("mineiro")
