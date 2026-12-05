import { rankOf, suitOf } from "@/lib/game/domain/cards"
import type { Card, Rank, Suit } from "@/lib/game/domain/types"

export const TRUCO_ORDER: readonly Rank[] = [
  "4",
  "5",
  "6",
  "7",
  "Q",
  "J",
  "K",
  "A",
  "2",
  "3",
]

export const MANILHA_SUITS: readonly Suit[] = ["D", "S", "H", "C"]

export const FIXED_MANILHAS: readonly Card[] = ["7D", "AS", "7H", "4C"]

export const isManilha = (card: Card, manilha: Rank | null): boolean =>
  manilha === null ? FIXED_MANILHAS.includes(card) : rankOf(card) === manilha

const manilhaLevel = (card: Card, manilha: Rank | null): number =>
  manilha === null
    ? FIXED_MANILHAS.indexOf(card)
    : MANILHA_SUITS.indexOf(suitOf(card))

export const trucoStrength = (card: Card, manilha: Rank | null): number =>
  isManilha(card, manilha)
    ? TRUCO_ORDER.length + manilhaLevel(card, manilha)
    : TRUCO_ORDER.indexOf(rankOf(card))

export const sortByStrength = (
  cards: readonly Card[],
  manilha: Rank | null
): readonly Card[] =>
  [...cards].sort(
    (a, b) => trucoStrength(a, manilha) - trucoStrength(b, manilha)
  )
