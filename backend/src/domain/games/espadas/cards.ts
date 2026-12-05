import { createFullDeck, rankOf, suitOf } from "../../cards/card.js"
import type { Card, Rank, Suit } from "../../cards/card.js"
import { TRIO_TABLE } from "./model.js"

export const TRUMP: Suit = "S"
export const SUIT_ORDER: readonly Suit[] = ["S", "H", "D", "C"]
const TRIO_DROPPED_RANK: Rank = "2"

export const deckFor = (playerCount: number): readonly Card[] => {
  const full = createFullDeck()
  return playerCount === TRIO_TABLE
    ? full.filter((card) => rankOf(card) !== TRIO_DROPPED_RANK)
    : full
}

const RANK_VALUES: Readonly<Record<Rank, number>> = {
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8,
  "9": 9,
  "10": 10,
  J: 11,
  Q: 12,
  K: 13,
  A: 14,
}

export const rankValue = (card: Card): number => RANK_VALUES[rankOf(card)]

export const isTrump = (card: Card): boolean => suitOf(card) === TRUMP

const suitIndex = (card: Card): number => SUIT_ORDER.indexOf(suitOf(card))

export const compareForHand = (first: Card, second: Card): number =>
  suitIndex(first) - suitIndex(second) || rankValue(second) - rankValue(first)

export const sortHand = (cards: readonly Card[]): readonly Card[] => [...cards].sort(compareForHand)

export const compareByValue = (first: Card, second: Card): number =>
  rankValue(first) - rankValue(second) || suitIndex(first) - suitIndex(second)

export const lowestOf = (cards: readonly Card[]): Card | undefined =>
  [...cards].sort(compareByValue)[0]

export const highestOf = (cards: readonly Card[]): Card | undefined =>
  [...cards].sort(compareByValue).at(-1)
