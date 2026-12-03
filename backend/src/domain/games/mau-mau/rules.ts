import type { GameRules } from "../../room/game-rules.js"
import { expireMauMau, playMauMau, removeMauMauPlayer } from "./actions.js"
import type { MauMauAction } from "./actions.js"
import type { MauMauErrorCode } from "./errors.js"
import { isFinished, MAU_MAU_ID, PLAYER_COUNTS, TURN_DURATION_MS } from "./model.js"
import type { MauMauGame } from "./model.js"
import { startGame } from "./setup.js"

export const mauMauRules: GameRules<MauMauGame, MauMauAction, MauMauErrorCode> = {
  id: MAU_MAU_ID,
  playerCounts: PLAYER_COUNTS,
  teamCount: null,
  turnDurationMs: TURN_DURATION_MS,
  start: startGame,
  play: playMauMau,
  expireTurn: expireMauMau,
  removePlayer: removeMauMauPlayer,
  winnerIds: (game) => (game.winnerId === null ? [] : [game.winnerId]),
  turnOf: (game) => ({ number: game.turn.number, playerId: game.turn.playerId }),
  isFinished,
}
