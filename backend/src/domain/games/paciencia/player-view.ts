import type { Card } from "../../cards/card.js"
import { canComplete, findAdvice, legalTargets } from "./analysis.js"
import { isFinished } from "./model.js"
import type { Destination, Foundations, Outcome, PacienciaGame, PlayerId } from "./model.js"

export interface ColumnView {
  readonly hidden: number
  readonly cards: readonly Card[]
}

export interface PacienciaMoves {
  readonly draw: boolean
  readonly undo: boolean
  readonly complete: boolean
  readonly giveUp: boolean
}

export interface PacienciaView {
  readonly viewerId: PlayerId
  readonly playerId: PlayerId
  readonly nickname: string
  readonly turnNumber: number
  readonly columns: readonly ColumnView[]
  readonly stockCount: number
  readonly wasteCount: number
  readonly wasteTop: Card | null
  readonly foundations: Foundations
  readonly moveCount: number
  readonly targets: Readonly<Record<string, readonly Destination[]>>
  readonly moves: PacienciaMoves
  readonly stuck: boolean
  readonly outcome: Outcome | null
}

const NO_MOVES: PacienciaMoves = { draw: false, undo: false, complete: false, giveUp: false }

export const toPacienciaView = (game: PacienciaGame, viewerId: PlayerId): PacienciaView => {
  const { layout } = game
  const playing = !isFinished(game) && viewerId === game.player.id
  return {
    viewerId,
    playerId: game.player.id,
    nickname: game.player.nickname,
    turnNumber: game.turnNumber,
    columns: layout.columns.map((column) => ({ hidden: column.down.length, cards: column.up })),
    stockCount: layout.stock.length,
    wasteCount: layout.waste.length,
    wasteTop: layout.waste.at(-1) ?? null,
    foundations: layout.foundations,
    moveCount: game.moveCount,
    targets: playing ? legalTargets(layout) : {},
    moves: playing
      ? {
          draw: layout.stock.length + layout.waste.length > 0,
          undo: game.history.length > 0,
          complete: canComplete(layout),
          giveUp: true,
        }
      : NO_MOVES,
    stuck: playing && !canComplete(layout) && findAdvice(layout) === null,
    outcome: game.outcome,
  }
}
