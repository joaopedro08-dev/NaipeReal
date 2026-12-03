import { suitOf } from "../../cards/card.js"
import type { Card, Suit } from "../../cards/card.js"
import { isTrump, rankValue } from "./cards.js"
import type { EspadasErrorCode } from "./errors.js"
import type { PlayerId, TrickPlay } from "./model.js"

export const ledSuitOf = (trick: readonly TrickPlay[]): Suit | null => {
  const [first] = trick
  return first ? suitOf(first.card) : null
}

export const beats = (card: Card, best: Card, led: Suit): boolean => {
  if (isTrump(best)) return isTrump(card) && rankValue(card) > rankValue(best)
  if (isTrump(card)) return true
  return suitOf(card) === led && rankValue(card) > rankValue(best)
}

export const winningPlay = (trick: readonly TrickPlay[]): TrickPlay | null => {
  const [first] = trick
  if (!first) return null
  const led = suitOf(first.card)
  return trick.reduce((best, play) => (beats(play.card, best.card, led) ? play : best), first)
}

export const trickWinner = (trick: readonly TrickPlay[]): PlayerId | null =>
  winningPlay(trick)?.playerId ?? null

export const legalCards = (
  hand: readonly Card[],
  trick: readonly TrickPlay[],
  spadesBroken: boolean
): readonly Card[] => {
  const led = ledSuitOf(trick)
  if (led === null) {
    const others = hand.filter((card) => !isTrump(card))
    return spadesBroken || others.length === 0 ? hand : others
  }
  const following = hand.filter((card) => suitOf(card) === led)
  return following.length > 0 ? following : hand
}

export const refusalFor = (
  hand: readonly Card[],
  trick: readonly TrickPlay[],
  spadesBroken: boolean,
  card: Card
): EspadasErrorCode | null => {
  if (!hand.includes(card)) return "CARD_NOT_IN_HAND"
  if (legalCards(hand, trick, spadesBroken).includes(card)) return null
  return trick.length === 0 ? "SPADES_NOT_BROKEN" : "MUST_FOLLOW_SUIT"
}
