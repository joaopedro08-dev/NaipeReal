import { rankOf, suitOf, SUITS } from "../../cards/card.js"
import type { Card, Suit } from "../../cards/card.js"
import { ACE, EIGHT, JACK, SEVEN } from "./cards.js"
import type { MauMauAction } from "./actions.js"
import type { PlayerId } from "./model.js"
import type { MauMauView } from "./player-view.js"

export type MauMauAdvice =
  "answerSeven" | "payPenalty" | "playJack" | "attack" | "play" | "draw"

export interface MauMauSuggestion {
  readonly action: MauMauAction
  readonly advice: MauMauAdvice
  readonly card: Card | null
  readonly suit: Suit | null
}

export interface MauMauHints {
  readonly playable: readonly Card[]
  readonly suit: Suit | null
  readonly lastCardIds: readonly PlayerId[]
  readonly suggestions: readonly MauMauSuggestion[]
}

const ATTACK_THRESHOLD = 2

const commonestSuit = (cards: readonly Card[]): Suit | null => {
  const tally = new Map<Suit, number>()
  for (const card of cards) tally.set(suitOf(card), (tally.get(suitOf(card)) ?? 0) + 1)
  return SUITS.reduce<Suit | null>(
    (best, suit) => ((tally.get(suit) ?? 0) > (tally.get(best as Suit) ?? 0) ? suit : best),
    null
  )
}

const without = (hand: readonly Card[], card: Card): readonly Card[] => {
  const index = hand.indexOf(card)
  return [...hand.slice(0, index), ...hand.slice(index + 1)]
}

const nextOpponentSize = (view: MauMauView): number => {
  const seats = view.players.filter((player) => player.status === "playing")
  const index = seats.findIndex((player) => player.id === view.viewerId)
  return seats[(index + 1) % seats.length]?.handSize ?? Number.POSITIVE_INFINITY
}

const scoreOf = (view: MauMauView, card: Card): number => {
  const rank = rankOf(card)
  const rest = without(view.hand, card)
  const sameSuit = rest.filter((other) => suitOf(other) === suitOf(card)).length
  if (rank === JACK) return -10
  if (rank === SEVEN || rank === EIGHT) {
    return nextOpponentSize(view) <= ATTACK_THRESHOLD ? 20 : 3 + sameSuit
  }
  if (rank === ACE) return 8 + sameSuit
  return sameSuit
}

const playAction = (view: MauMauView, card: Card): MauMauAction => {
  const rest = without(view.hand, card)
  const suit = rankOf(card) === JACK && rest.length > 0 ? commonestSuit(rest) : null
  return {
    type: "play",
    card,
    ...(suit ? { suit } : {}),
    callMau: rest.length === 1,
  }
}

const adviceFor = (view: MauMauView, card: Card): MauMauAdvice => {
  if (view.penalty > 0) return "answerSeven"
  if (rankOf(card) === JACK) return "playJack"
  const attacking = rankOf(card) === SEVEN || rankOf(card) === EIGHT
  return attacking && nextOpponentSize(view) <= ATTACK_THRESHOLD ? "attack" : "play"
}

const bestCard = (view: MauMauView): Card | null =>
  view.moves.play.reduce<Card | null>(
    (best, card) => (best === null || scoreOf(view, card) > scoreOf(view, best) ? card : best),
    null
  )

const suggestionFor = (view: MauMauView): MauMauSuggestion | null => {
  const card = bestCard(view)
  if (card) {
    const action = playAction(view, card)
    return {
      action,
      advice: adviceFor(view, card),
      card,
      suit: action.type === "play" ? (action.suit ?? null) : null,
    }
  }
  if (view.moves.draw) {
    return {
      action: { type: "draw" },
      advice: view.penalty > 0 ? "payPenalty" : "draw",
      card: null,
      suit: null,
    }
  }
  return null
}

export const computeMauMauHints = (view: MauMauView): MauMauHints => {
  const suggestion = suggestionFor(view)
  return {
    playable: view.moves.play,
    suit: view.hand.length > 1 ? commonestSuit(view.hand) : null,
    lastCardIds: view.players
      .filter(
        (player) =>
          player.id !== view.viewerId && player.status === "playing" && player.handSize === 1
      )
      .map((player) => player.id),
    suggestions: suggestion ? [suggestion] : [],
  }
}
