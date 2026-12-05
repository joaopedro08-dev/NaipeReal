import { RANKS, rankOf, suitOf } from "../../cards/card.js"
import type { Card } from "../../cards/card.js"
import { CARDS_PER_SUIT, KING_VALUE } from "./model.js"
import type { Column, Foundations, Layout } from "./model.js"

export const valueOf = (card: Card): number => RANKS.indexOf(rankOf(card)) + 1

export const isRed = (card: Card): boolean => suitOf(card) === "H" || suitOf(card) === "D"

export const fitsOnColumn = (card: Card, column: Column): boolean => {
  const target = column.up.at(-1)
  if (!target) return valueOf(card) === KING_VALUE
  return valueOf(card) === valueOf(target) - 1 && isRed(card) !== isRed(target)
}

export const fitsOnFoundation = (card: Card, foundations: Foundations): boolean =>
  valueOf(card) === foundations[suitOf(card)] + 1

export const cardsOnFoundations = (foundations: Foundations): number =>
  Object.values(foundations).reduce((total, count) => total + count, 0)

export const isWon = (layout: Layout): boolean =>
  Object.values(layout.foundations).every((count) => count === CARDS_PER_SUIT)
