import { suitOf } from "../../cards/card.js"
import type { Card } from "../../cards/card.js"
import { deckFor, highestOf, isTrump, lowestOf, rankValue } from "./cards.js"
import type { EspadasAction } from "./actions.js"
import { handSizeFor } from "./model.js"
import type { PlayerId } from "./model.js"
import type { EspadasView } from "./player-view.js"
import { beats, ledSuitOf, winningPlay } from "./tricks.js"

export type EspadasAdvice =
  | "bid"
  | "bidNil"
  | "leadStrong"
  | "leadLow"
  | "partnerWinning"
  | "beatCheapest"
  | "cannotBeat"
  | "duckForNil"

export interface EspadasSuggestion {
  readonly action: EspadasAction
  readonly advice: EspadasAdvice
  readonly card: Card | null
  readonly amount: number | null
}

export interface EspadasHints {
  readonly suggestedBid: number | null
  readonly playable: readonly Card[]
  readonly spadesLeft: number
  readonly spadesBroken: boolean
  readonly nilAtRiskId: PlayerId | null
  readonly suggestions: readonly EspadasSuggestion[]
}

const ACE = 14
const KING = 13
const QUEEN = 12
const NIL_SAFE_TOP = 11
const NIL_SAFE_SPADE_TOP = 8
const NIL_SAFE_SPADES = 3
const LONG_SPADES = 4
const DUEL_TABLE = 2
const TEAM_TABLE = 4
const DUEL_SPADE_WEIGHT = 0.75
const DUEL_LOW_WEIGHT = 0.05
const DUEL_HIGH_WEIGHTS: Readonly<Record<number, number>> = {
  14: 0.9,
  13: 0.75,
  12: 0.6,
  11: 0.45,
  10: 0.35,
  9: 0.25,
}

const bySuit = (hand: readonly Card[]): ReadonlyMap<string, readonly Card[]> =>
  hand.reduce((groups, card) => {
    const suit = suitOf(card)
    return groups.set(suit, [...(groups.get(suit) ?? []), card])
  }, new Map<string, readonly Card[]>())

const spadesTricks = (spades: readonly Card[]): number => {
  const top = spades.filter((card) => rankValue(card) >= QUEEN).length
  return top + Math.max(0, spades.length - LONG_SPADES)
}

const offSuitTricks = (suits: ReadonlyMap<string, readonly Card[]>): number =>
  [...suits.entries()]
    .filter(([suit]) => suit !== "S")
    .reduce((total, [, cards]) => {
      const aces = cards.filter((card) => rankValue(card) === ACE).length
      const kings = cards.some((card) => rankValue(card) === KING) && cards.length > 1 ? 1 : 0
      return total + aces + kings
    }, 0)

export const estimateTricks = (hand: readonly Card[]): number => {
  const suits = bySuit(hand)
  return spadesTricks(suits.get("S") ?? []) + offSuitTricks(suits)
}

const nilIsSafe = (hand: readonly Card[]): boolean => {
  const spades = hand.filter(isTrump)
  return (
    hand.every((card) => rankValue(card) <= NIL_SAFE_TOP) &&
    spades.every((card) => rankValue(card) <= NIL_SAFE_SPADE_TOP) &&
    spades.length <= NIL_SAFE_SPADES
  )
}

const duelWeight = (card: Card): number =>
  isTrump(card) ? DUEL_SPADE_WEIGHT : (DUEL_HIGH_WEIGHTS[rankValue(card)] ?? DUEL_LOW_WEIGHT)

export const estimateDuelTricks = (hand: readonly Card[]): number =>
  Math.round(hand.reduce((total, card) => total + duelWeight(card), 0))

export const suggestBid = (hand: readonly Card[], playerCount: number = TEAM_TABLE): number => {
  const estimate = playerCount === DUEL_TABLE ? estimateDuelTricks(hand) : estimateTricks(hand)
  if (estimate === 0) return nilIsSafe(hand) ? 0 : 1
  return Math.min(handSizeFor(playerCount), estimate)
}

const myPlayer = (view: EspadasView) => view.players.find((player) => player.id === view.viewerId)

const spadesLeftOf = (view: EspadasView): number =>
  deckFor(view.players.length).filter(isTrump).length -
  view.played.filter(isTrump).length -
  view.hand.filter(isTrump).length

const nilAtRiskOf = (view: EspadasView): PlayerId | null => {
  const best = winningPlay(view.trick)
  if (!best || view.trick.length === view.players.length) return null
  const holder = view.players.find((player) => player.id === best.playerId)
  const same = holder !== undefined && holder.team === view.viewerTeam
  return same && holder.bid === 0 && holder.tricks === 0 ? holder.id : null
}

const playSuggestion = (card: Card, advice: EspadasAdvice): EspadasSuggestion => ({
  action: { type: "play", card },
  advice,
  card,
  amount: null,
})

const cheapestWinner = (view: EspadasView, bestCard: Card, led: ReturnType<typeof ledSuitOf>) =>
  led === null ? undefined : lowestOf(view.moves.play.filter((card) => beats(card, bestCard, led)))

const loserBelow = (view: EspadasView, bestCard: Card, led: ReturnType<typeof ledSuitOf>) =>
  led === null
    ? undefined
    : highestOf(view.moves.play.filter((card) => !beats(card, bestCard, led)))

const duckSuggestion = (view: EspadasView): EspadasSuggestion | null => {
  const best = winningPlay(view.trick)
  const led = ledSuitOf(view.trick)
  const card = best
    ? (loserBelow(view, best.card, led) ?? lowestOf(view.moves.play))
    : lowestOf(view.moves.play)
  return card ? playSuggestion(card, "duckForNil") : null
}

const leadSuggestion = (view: EspadasView): EspadasSuggestion | null => {
  const plain = view.moves.play.filter((card) => !isTrump(card))
  const strong = highestOf(plain)
  if (strong && rankValue(strong) >= KING) return playSuggestion(strong, "leadStrong")
  const low = lowestOf(plain.length > 0 ? plain : view.moves.play)
  return low ? playSuggestion(low, "leadLow") : null
}

const followSuggestion = (view: EspadasView): EspadasSuggestion | null => {
  const best = winningPlay(view.trick)
  const led = ledSuitOf(view.trick)
  const lowest = lowestOf(view.moves.play)
  if (!best || !lowest) return null
  const partnerWinning =
    view.players.find((player) => player.id === best.playerId)?.team === view.viewerTeam
  if (partnerWinning) return playSuggestion(lowest, "partnerWinning")
  const winner = cheapestWinner(view, best.card, led)
  return winner ? playSuggestion(winner, "beatCheapest") : playSuggestion(lowest, "cannotBeat")
}

const bidSuggestions = (view: EspadasView): readonly EspadasSuggestion[] => {
  const amount = suggestBid(view.hand, view.players.length)
  return [
    {
      action: { type: "bid", amount },
      advice: amount === 0 ? "bidNil" : "bid",
      card: null,
      amount,
    },
  ]
}

const playSuggestions = (view: EspadasView): readonly EspadasSuggestion[] => {
  const me = myPlayer(view)
  const avoidingTricks = me?.bid === 0 && me.tricks === 0
  const suggestion = avoidingTricks
    ? duckSuggestion(view)
    : view.trick.length === 0
      ? leadSuggestion(view)
      : followSuggestion(view)
  return suggestion ? [suggestion] : []
}

const suggestionsOf = (view: EspadasView): readonly EspadasSuggestion[] => {
  if (view.moves.bid) return bidSuggestions(view)
  return view.moves.play.length > 0 ? playSuggestions(view) : []
}

export const computeEspadasHints = (view: EspadasView): EspadasHints => ({
  suggestedBid: view.phase === "bidding" ? suggestBid(view.hand, view.players.length) : null,
  playable: view.moves.play,
  spadesLeft: spadesLeftOf(view),
  spadesBroken: view.spadesBroken,
  nilAtRiskId: nilAtRiskOf(view),
  suggestions: suggestionsOf(view),
})
