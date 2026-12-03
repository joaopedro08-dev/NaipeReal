import { rankOf, suitOf } from "../../cards/card.js"
import type { Card, Suit } from "../../cards/card.js"
import type { RandomSource } from "../../shared/random.js"
import { shuffle } from "../../shared/random.js"
import { err, ok } from "../../shared/result.js"
import type { Result } from "../../shared/result.js"
import { ACE, EIGHT, isPlayable, JACK, matchesTop, playableOf, SEVEN } from "./cards.js"
import type { MauMauErrorCode } from "./errors.js"
import {
  findPlayer,
  getPlayer,
  isFinished,
  MAU_PENALTY,
  MIN_PLAYERS,
  nextPlayingAfter,
  playingOf,
  replacePlayer,
  SEVEN_PENALTY,
  withEvents,
  withoutOne,
} from "./model.js"
import type { MauMauEndReason, MauMauGame, PlayerId } from "./model.js"

export type MauMauAction =
  | {
      readonly type: "play"
      readonly card: Card
      readonly suit?: Suit | undefined
      readonly callMau?: boolean | undefined
    }
  | { readonly type: "draw" }
  | { readonly type: "pass" }

type Outcome = Result<MauMauGame, MauMauErrorCode>

interface Drawn {
  readonly game: MauMauGame
  readonly cards: readonly Card[]
}

const restock = (game: MauMauGame, random: RandomSource): MauMauGame => {
  if (game.stock.length > 0 || game.discard.length <= 1) return game
  const pile = game.discard.slice(0, -1)
  return withEvents(
    { ...game, stock: shuffle(pile, random), discard: game.discard.slice(-1) },
    { type: "restocked", count: pile.length }
  )
}

const drawCards = (
  game: MauMauGame,
  playerId: PlayerId,
  count: number,
  random: RandomSource
): Drawn => {
  let current = game
  const cards: Card[] = []
  while (cards.length < count) {
    current = restock(current, random)
    const [card, ...stock] = current.stock
    if (!card) break
    cards.push(card)
    current = { ...current, stock }
  }
  const player = getPlayer(current, playerId)
  return { game: replacePlayer(current, { ...player, hand: [...player.hand, ...cards] }), cards }
}

const finish = (
  game: MauMauGame,
  reason: MauMauEndReason,
  winnerId: PlayerId | null
): MauMauGame => {
  const ended: MauMauGame = { ...game, endReason: reason, winnerId }
  if (reason === "deadlock") return withEvents(ended, { type: "deadlock", winnerId })
  return winnerId ? withEvents(ended, { type: "won", playerId: winnerId }) : ended
}

const fewestCards = (game: MauMauGame): PlayerId | null => {
  const sizes = playingOf(game).map((player) => player.hand.length)
  const least = Math.min(...sizes)
  const holders = playingOf(game).filter((player) => player.hand.length === least)
  return holders.length === 1 ? (holders[0]?.id ?? null) : null
}

const moveTurn = (game: MauMauGame, playerId: PlayerId): MauMauGame => ({
  ...game,
  turn: { number: game.turn.number + 1, playerId, stage: "start", drawn: null },
})

const closeTurn = (game: MauMauGame, fromId: PlayerId, idle: boolean): MauMauGame => {
  const idleTurns = idle ? game.idleTurns + 1 : 0
  const settled: MauMauGame = { ...game, idleTurns, skippedId: null }
  if (idleTurns >= playingOf(settled).length) return finish(settled, "deadlock", fewestCards(settled))
  return moveTurn(settled, nextPlayingAfter(settled, fromId))
}

const payPenalty = (game: MauMauGame, playerId: PlayerId, random: RandomSource): MauMauGame => {
  const { game: drawn, cards } = drawCards(game, playerId, game.penalty, random)
  const paid = cards.length > 0 ? withEvents(drawn, { type: "paidPenalty", playerId, count: cards.length }) : drawn
  return closeTurn({ ...paid, penalty: 0 }, playerId, cards.length === 0)
}

const drawOne = (
  game: MauMauGame,
  playerId: PlayerId,
  random: RandomSource,
  keepIfPlayable: boolean
): MauMauGame => {
  const { game: drawn, cards } = drawCards(game, playerId, 1, random)
  const [card] = cards
  if (!card) return closeTurn(withEvents(drawn, { type: "passed", playerId }), playerId, true)
  const noted = withEvents(drawn, { type: "drew", playerId, count: 1 })
  const hand = getPlayer(noted, playerId).hand
  if (keepIfPlayable && isPlayable(noted, hand, card)) {
    return {
      ...noted,
      idleTurns: 0,
      skippedId: null,
      turn: { ...noted.turn, stage: "drawn", drawn: card },
    }
  }
  return closeTurn(withEvents(noted, { type: "passed", playerId }), playerId, false)
}

const draw = (game: MauMauGame, playerId: PlayerId, random: RandomSource): Outcome => {
  if (game.penalty > 0) return ok(payPenalty(game, playerId, random))
  if (playableOf(game, getPlayer(game, playerId).hand).length > 0) return err("HAS_PLAYABLE_CARD")
  return ok(drawOne(game, playerId, random, true))
}

const pass = (game: MauMauGame, playerId: PlayerId): Outcome => {
  if (game.turn.stage !== "drawn") return err("NOTHING_TO_PASS")
  return ok(closeTurn(withEvents(game, { type: "passed", playerId }), playerId, false))
}

const refusalOfPlay = (
  game: MauMauGame,
  hand: readonly Card[],
  card: Card,
  suit: Suit | undefined
): MauMauErrorCode | null => {
  if (!hand.includes(card)) return "CARD_NOT_IN_HAND"
  if (!matchesTop(game, card)) return "CARD_NOT_PLAYABLE"
  const rank = rankOf(card)
  if (rank === ACE && hand.length === 1) return "ACE_AS_LAST_CARD"
  if (rank !== JACK) return suit ? "SUIT_NOT_ALLOWED" : null
  return suit || hand.length === 1 ? null : "SUIT_REQUIRED"
}

const afterEffect = (game: MauMauGame, playerId: PlayerId, card: Card): MauMauGame => {
  switch (rankOf(card)) {
    case SEVEN:
      return moveTurn(
        { ...game, penalty: game.penalty + SEVEN_PENALTY },
        nextPlayingAfter(game, playerId)
      )
    case EIGHT: {
      const skipped = nextPlayingAfter(game, playerId)
      return moveTurn(
        withEvents({ ...game, skippedId: skipped }, { type: "skipped", playerId: skipped }),
        nextPlayingAfter(game, skipped)
      )
    }
    case ACE:
      return moveTurn(game, playerId)
    default:
      return moveTurn(game, nextPlayingAfter(game, playerId))
  }
}

const settleMau = (
  game: MauMauGame,
  playerId: PlayerId,
  callMau: boolean,
  random: RandomSource
): MauMauGame => {
  if (getPlayer(game, playerId).hand.length !== 1) return game
  if (callMau) return withEvents(game, { type: "calledMau", playerId })
  const { game: fined, cards } = drawCards(game, playerId, MAU_PENALTY, random)
  return cards.length > 0
    ? withEvents(fined, { type: "forgotMau", playerId, count: cards.length })
    : fined
}

const play = (
  game: MauMauGame,
  playerId: PlayerId,
  action: Extract<MauMauAction, { type: "play" }>,
  random: RandomSource
): Outcome => {
  const player = getPlayer(game, playerId)
  const { card, suit } = action
  const refusal = refusalOfPlay(game, player.hand, card, suit)
  if (refusal) return err(refusal)
  const hand = withoutOne(player.hand, card) as readonly Card[]
  const chosen = rankOf(card) === JACK && hand.length > 0 ? suit : undefined
  const placed = withEvents(
    replacePlayer(
      {
        ...game,
        discard: [...game.discard, card],
        suit: chosen ?? suitOf(card),
        skippedId: null,
        idleTurns: 0,
      },
      { ...player, hand }
    ),
    { type: "played", playerId, card },
    ...(chosen ? [{ type: "chose" as const, playerId, suit: chosen }] : [])
  )
  if (hand.length === 0) return ok(finish(placed, "emptied", playerId))
  const moved = afterEffect(placed, playerId, card)
  return ok(settleMau(moved, playerId, action.callMau === true, random))
}

const refusalOf = (game: MauMauGame, playerId: PlayerId): MauMauErrorCode | null => {
  if (isFinished(game)) return "GAME_FINISHED"
  return game.turn.playerId === playerId ? null : "NOT_YOUR_TURN"
}

export const playMauMau = (
  game: MauMauGame,
  playerId: PlayerId,
  action: MauMauAction,
  random: RandomSource
): Outcome => {
  const refusal = refusalOf(game, playerId)
  if (refusal) return err(refusal)
  switch (action.type) {
    case "play":
      return play(game, playerId, action, random)
    case "draw":
      return draw(game, playerId, random)
    case "pass":
      return pass(game, playerId)
  }
}

export const expireMauMau = (game: MauMauGame, random: RandomSource): MauMauGame => {
  if (isFinished(game)) return game
  const playerId = game.turn.playerId
  const timedOut = withEvents(game, { type: "timedOut", playerId })
  if (timedOut.penalty > 0) return payPenalty(timedOut, playerId, random)
  if (timedOut.turn.stage === "drawn") {
    return closeTurn(withEvents(timedOut, { type: "passed", playerId }), playerId, false)
  }
  return drawOne(timedOut, playerId, random, false)
}

export const removeMauMauPlayer = (
  game: MauMauGame,
  playerId: PlayerId,
  random: RandomSource
): MauMauGame => {
  const leaving = findPlayer(game, playerId)
  if (isFinished(game) || leaving?.status !== "playing") return game
  const reduced = withEvents(
    {
      ...replacePlayer(game, { ...leaving, hand: [], status: "left" }),
      stock: shuffle([...game.stock, ...leaving.hand], random),
    },
    { type: "playerLeft", playerId, returnedCount: leaving.hand.length }
  )
  const remaining = playingOf(reduced)
  if (remaining.length < MIN_PLAYERS) return finish(reduced, "abandoned", remaining[0]?.id ?? null)
  if (game.turn.playerId !== playerId) return reduced
  return moveTurn({ ...reduced, skippedId: null }, nextPlayingAfter(reduced, playerId))
}
