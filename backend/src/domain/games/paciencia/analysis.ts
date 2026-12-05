import type { Card } from "../../cards/card.js"
import { fitsOnColumn, fitsOnFoundation } from "./cards.js"
import { COLUMN_COUNT } from "./model.js"
import type { Destination, Layout } from "./model.js"
import { locate, moveCards, problemFrom } from "./moves.js"
import type { Source } from "./moves.js"

export type AdviceReason = "foundation" | "reveal" | "waste" | "unblock"

export type Advice =
  | {
      readonly kind: "move"
      readonly card: Card
      readonly to: Destination
      readonly reason: AdviceReason
    }
  | { readonly kind: "draw" }

interface Move {
  readonly card: Card
  readonly to: Destination
}

const SEARCH_LIMIT = 64

const DESTINATIONS: readonly Destination[] = [
  "foundation",
  ...Array.from({ length: COLUMN_COUNT }, (_, index) => index),
]

const movesNothing = (layout: Layout, source: Source, to: Destination): boolean => {
  if (to === "foundation" || source.pile !== "column" || source.position > 0) return false
  return layout.columns[source.column]?.down.length === 0 && layout.columns[to]?.up.length === 0
}

export const destinationsOf = (layout: Layout, card: Card): readonly Destination[] => {
  const source = locate(layout, card)
  if (!source) return []
  return DESTINATIONS.filter(
    (to) => problemFrom(layout, card, source, to) === null && !movesNothing(layout, source, to)
  )
}

export const movableCards = (layout: Layout): readonly Card[] => [
  ...layout.waste.slice(-1),
  ...layout.columns.flatMap((column) => column.up),
]

export const legalTargets = (layout: Layout): Readonly<Record<string, readonly Destination[]>> =>
  Object.fromEntries(
    movableCards(layout).flatMap((card) => {
      const targets = destinationsOf(layout, card)
      return targets.length > 0 ? [[card, targets]] : []
    })
  )

const columnTargets = (layout: Layout, card: Card): readonly number[] =>
  destinationsOf(layout, card).filter((to): to is number => to !== "foundation")

const foundationAdvice = (layout: Layout): Advice | null => {
  const ends = [
    ...layout.columns.flatMap((column) => column.up.slice(-1)),
    ...layout.waste.slice(-1),
  ]
  const card = ends.find((candidate) => fitsOnFoundation(candidate, layout.foundations))
  return card ? { kind: "move", card, to: "foundation", reason: "foundation" } : null
}

const revealAdvice = (layout: Layout): Advice | null => {
  const hiding = layout.columns
    .filter((column) => column.down.length > 0)
    .sort((first, second) => second.down.length - first.down.length)
  for (const column of hiding) {
    const card = column.up[0]
    const to = card ? columnTargets(layout, card)[0] : undefined
    if (card && to !== undefined) return { kind: "move", card, to, reason: "reveal" }
  }
  return null
}

const wasteAdvice = (layout: Layout): Advice | null => {
  const card = layout.waste.at(-1)
  const to = card ? columnTargets(layout, card)[0] : undefined
  return card && to !== undefined ? { kind: "move", card, to, reason: "waste" } : null
}

const immediateAdvice = (layout: Layout): Advice | null =>
  foundationAdvice(layout) ?? revealAdvice(layout) ?? wasteAdvice(layout)

const hasUsefulStockCard = (layout: Layout): boolean =>
  [...layout.stock, ...layout.waste.slice(0, -1)].some(
    (card) =>
      fitsOnFoundation(card, layout.foundations) ||
      layout.columns.some((column) => fitsOnColumn(card, column))
  )

const shuffles = (layout: Layout): readonly Move[] =>
  layout.columns.flatMap((column) =>
    column.up.flatMap((card, position) =>
      position === 0 && column.down.length > 0
        ? []
        : columnTargets(layout, card).map((to) => ({ card, to }))
    )
  )

const shapeOf = (layout: Layout): string =>
  layout.columns
    .map((column) => `${column.down.length}:${column.up.join("")}`)
    .sort()
    .join("|")

const unblockAdvice = (layout: Layout): Advice | null => {
  const seen = new Set([shapeOf(layout)])
  const queue: { readonly layout: Layout; readonly first: Move | null }[] = [
    { layout, first: null },
  ]
  for (let head = 0; head < queue.length && seen.size < SEARCH_LIMIT; head++) {
    const node = queue[head]
    if (!node) break
    for (const move of shuffles(node.layout)) {
      const moved = moveCards(node.layout, move.card, move.to)
      if (!moved.ok) continue
      const shape = shapeOf(moved.value)
      if (seen.has(shape)) continue
      seen.add(shape)
      const first = node.first ?? move
      if (immediateAdvice(moved.value) || hasUsefulStockCard(moved.value)) {
        return { kind: "move", ...first, reason: "unblock" }
      }
      queue.push({ layout: moved.value, first })
    }
  }
  return null
}

export const findAdvice = (layout: Layout): Advice | null =>
  immediateAdvice(layout) ?? (hasUsefulStockCard(layout) ? { kind: "draw" } : unblockAdvice(layout))

export const canComplete = (layout: Layout): boolean =>
  layout.stock.length === 0 && layout.columns.every((column) => column.down.length === 0)
