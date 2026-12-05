import { suitOf } from "../../cards/card.js"
import type { Card } from "../../cards/card.js"
import { err, ok } from "../../shared/result.js"
import type { Result } from "../../shared/result.js"
import { fitsOnColumn, fitsOnFoundation, valueOf } from "./cards.js"
import type { PacienciaErrorCode } from "./errors.js"
import { KING_VALUE } from "./model.js"
import type { Column, Destination, Layout } from "./model.js"

export type Source =
  | { readonly pile: "waste" }
  | { readonly pile: "column"; readonly column: number; readonly position: number }

export const locate = (layout: Layout, card: Card): Source | null => {
  if (layout.waste.at(-1) === card) return { pile: "waste" }
  const column = layout.columns.findIndex((candidate) => candidate.up.includes(card))
  if (column < 0) return null
  return { pile: "column", column, position: layout.columns[column]?.up.indexOf(card) ?? 0 }
}

const cardsFrom = (layout: Layout, card: Card, source: Source): readonly Card[] =>
  source.pile === "waste"
    ? [card]
    : (layout.columns[source.column]?.up.slice(source.position) ?? [])

const columnProblem = (
  layout: Layout,
  card: Card,
  source: Source,
  index: number
): PacienciaErrorCode | null => {
  const column = layout.columns[index]
  if (!column) return "CARD_NOT_MOVABLE"
  if (source.pile === "column" && source.column === index) return "ALREADY_THERE"
  if (column.up.length === 0 && valueOf(card) !== KING_VALUE) return "COLUMN_NEEDS_KING"
  return fitsOnColumn(card, column) ? null : "COLUMN_SEQUENCE"
}

export const problemFrom = (
  layout: Layout,
  card: Card,
  source: Source,
  to: Destination
): PacienciaErrorCode | null => {
  if (to !== "foundation") return columnProblem(layout, card, source, to)
  if (cardsFrom(layout, card, source).length > 1) return "FOUNDATION_ONE_CARD"
  return fitsOnFoundation(card, layout.foundations) ? null : "FOUNDATION_ORDER"
}

const without = (column: Column, position: number): Column => {
  const up = column.up.slice(0, position)
  if (up.length > 0 || column.down.length === 0) return { down: column.down, up }
  return { down: column.down.slice(0, -1), up: column.down.slice(-1) }
}

const lift = (layout: Layout, source: Source): Layout =>
  source.pile === "waste"
    ? { ...layout, waste: layout.waste.slice(0, -1) }
    : {
        ...layout,
        columns: layout.columns.map((column, index) =>
          index === source.column ? without(column, source.position) : column
        ),
      }

const place = (layout: Layout, cards: readonly Card[], to: Destination): Layout => {
  if (to === "foundation") {
    const suit = suitOf(cards[0] as Card)
    return {
      ...layout,
      foundations: { ...layout.foundations, [suit]: layout.foundations[suit] + 1 },
    }
  }
  return {
    ...layout,
    columns: layout.columns.map((column, index) =>
      index === to ? { down: column.down, up: [...column.up, ...cards] } : column
    ),
  }
}

export const moveCards = (
  layout: Layout,
  card: Card,
  to: Destination
): Result<Layout, PacienciaErrorCode> => {
  const source = locate(layout, card)
  if (!source) return err("CARD_NOT_MOVABLE")
  const problem = problemFrom(layout, card, source, to)
  if (problem) return err(problem)
  return ok(place(lift(layout, source), cardsFrom(layout, card, source), to))
}

export const turnStock = (layout: Layout): Result<Layout, PacienciaErrorCode> => {
  const next = layout.stock.at(-1)
  if (next) {
    return ok({ ...layout, stock: layout.stock.slice(0, -1), waste: [...layout.waste, next] })
  }
  if (layout.waste.length === 0) return err("STOCK_AND_WASTE_EMPTY")
  return ok({ ...layout, stock: [...layout.waste].reverse(), waste: [] })
}
