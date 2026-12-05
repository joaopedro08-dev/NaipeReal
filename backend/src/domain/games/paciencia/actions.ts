import type { Card } from "../../cards/card.js"
import { err, ok } from "../../shared/result.js"
import type { Result } from "../../shared/result.js"
import { canComplete } from "./analysis.js"
import { cardsOnFoundations, isWon } from "./cards.js"
import type { PacienciaErrorCode } from "./errors.js"
import { CARDS_PER_SUIT, isFinished, UNDO_LIMIT } from "./model.js"
import type { Destination, Layout, PacienciaGame, PlayerId } from "./model.js"
import { moveCards, turnStock } from "./moves.js"

export type PacienciaAction =
  | { readonly type: "move"; readonly card: Card; readonly to: Destination }
  | { readonly type: "draw" }
  | { readonly type: "undo" }
  | { readonly type: "complete" }
  | { readonly type: "giveUp" }

type Outcome = Result<PacienciaGame, PacienciaErrorCode>

const DECK_COMPLETE = CARDS_PER_SUIT * 4

const record = (game: PacienciaGame, layout: Layout): PacienciaGame => ({
  ...game,
  layout,
  history: [...game.history, game.layout].slice(-UNDO_LIMIT),
  moveCount: game.moveCount + 1,
  turnNumber: game.turnNumber + 1,
  outcome: isWon(layout) ? "won" : null,
})

const apply = (game: PacienciaGame, layout: Result<Layout, PacienciaErrorCode>): Outcome =>
  layout.ok ? ok(record(game, layout.value)) : layout

const undo = (game: PacienciaGame): Outcome => {
  const previous = game.history.at(-1)
  if (!previous) return err("NOTHING_TO_UNDO")
  return ok({
    ...game,
    layout: previous,
    history: game.history.slice(0, -1),
    turnNumber: game.turnNumber + 1,
  })
}

const complete = (game: PacienciaGame): Outcome => {
  if (!canComplete(game.layout)) return err("CANNOT_COMPLETE")
  return ok({
    ...game,
    layout: {
      columns: game.layout.columns.map(() => ({ down: [], up: [] })),
      stock: [],
      waste: [],
      foundations: {
        C: CARDS_PER_SUIT,
        D: CARDS_PER_SUIT,
        H: CARDS_PER_SUIT,
        S: CARDS_PER_SUIT,
      },
    },
    history: [],
    moveCount: game.moveCount + DECK_COMPLETE - cardsOnFoundations(game.layout.foundations),
    turnNumber: game.turnNumber + 1,
    outcome: "won",
  })
}

export const playPaciencia = (
  game: PacienciaGame,
  playerId: PlayerId,
  action: PacienciaAction
): Outcome => {
  if (isFinished(game)) return err("GAME_FINISHED")
  if (playerId !== game.player.id) return err("NOT_YOUR_TURN")
  switch (action.type) {
    case "move":
      return apply(game, moveCards(game.layout, action.card, action.to))
    case "draw":
      return apply(game, turnStock(game.layout))
    case "undo":
      return undo(game)
    case "complete":
      return complete(game)
    case "giveUp":
      return ok({ ...game, history: [], turnNumber: game.turnNumber + 1, outcome: "gaveUp" })
  }
}

export const removePacienciaPlayer = (game: PacienciaGame, playerId: PlayerId): PacienciaGame =>
  isFinished(game) || playerId !== game.player.id
    ? game
    : { ...game, history: [], turnNumber: game.turnNumber + 1, outcome: "left" }
