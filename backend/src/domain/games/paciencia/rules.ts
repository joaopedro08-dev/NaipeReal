import type { GameRules } from "../../room/game-rules.js"
import { playPaciencia, removePacienciaPlayer } from "./actions.js"
import type { PacienciaAction } from "./actions.js"
import type { PacienciaErrorCode } from "./errors.js"
import { isFinished, PACIENCIA_ID, PLAYER_COUNTS } from "./model.js"
import type { PacienciaGame } from "./model.js"
import { startGame } from "./setup.js"

export const pacienciaRules: GameRules<PacienciaGame, PacienciaAction, PacienciaErrorCode> = {
  id: PACIENCIA_ID,
  playerCounts: PLAYER_COUNTS,
  teamCount: null,
  turnDurationMs: null,
  start: startGame,
  play: playPaciencia,
  expireTurn: (game) => game,
  removePlayer: removePacienciaPlayer,
  winnerIds: (game) => (game.outcome === "won" ? [game.player.id] : []),
  turnOf: (game) => ({ number: game.turnNumber, playerId: game.player.id }),
  isFinished,
}
