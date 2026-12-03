import type { GameRules } from "../../room/game-rules.js"
import { expireEspadas, playEspadas, removeEspadasPlayer } from "./actions.js"
import type { EspadasAction } from "./actions.js"
import type { EspadasErrorCode } from "./errors.js"
import { ESPADAS_ID, isFinished, PLAYER_COUNTS, TEAM_COUNT, TURN_DURATION_MS } from "./model.js"
import type { EspadasGame } from "./model.js"
import { espadasPauseAfter } from "./pacing.js"
import { startGame } from "./setup.js"

export const espadasRules: GameRules<EspadasGame, EspadasAction, EspadasErrorCode> = {
  id: ESPADAS_ID,
  playerCounts: PLAYER_COUNTS,
  teamCount: TEAM_COUNT,
  turnDurationMs: TURN_DURATION_MS,
  start: startGame,
  play: playEspadas,
  expireTurn: expireEspadas,
  removePlayer: removeEspadasPlayer,
  winnerIds: (game) =>
    game.winnerTeam === null
      ? []
      : game.players.filter((player) => player.team === game.winnerTeam).map((player) => player.id),
  turnOf: (game) => ({
    number: game.step,
    playerId: game.currentPlayerId,
    automatic: game.pending !== null,
  }),
  isFinished,
  pauseAfter: espadasPauseAfter,
}
