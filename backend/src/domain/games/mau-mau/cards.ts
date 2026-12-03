import { rankOf, suitOf } from "../../cards/card.js"
import type { Card, Rank } from "../../cards/card.js"
import type { MauMauGame } from "./model.js"

export const SEVEN: Rank = "7"
export const EIGHT: Rank = "8"
export const JACK: Rank = "J"
export const ACE: Rank = "A"

const EFFECT_RANKS: readonly Rank[] = [SEVEN, EIGHT, JACK, ACE]

export const hasEffect = (card: Card): boolean => EFFECT_RANKS.includes(rankOf(card))

export const matchesTop = (game: MauMauGame, card: Card): boolean => {
  const top = game.discard.at(-1)
  if (rankOf(card) === JACK) return game.penalty === 0
  if (game.penalty > 0) return rankOf(card) === SEVEN
  return suitOf(card) === game.suit || (top !== undefined && rankOf(card) === rankOf(top))
}

export const isPlayable = (game: MauMauGame, hand: readonly Card[], card: Card): boolean => {
  if (!hand.includes(card) || !matchesTop(game, card)) return false
  return !(rankOf(card) === ACE && hand.length === 1)
}

export const playableOf = (game: MauMauGame, hand: readonly Card[]): readonly Card[] =>
  [...new Set(hand)].filter((card) => isPlayable(game, hand, card))
