import { createFullDeck, suitOf } from "../../cards/card.js"
import type { Card } from "../../cards/card.js"
import type { RandomSource } from "../../shared/random.js"
import { shuffle } from "../../shared/random.js"
import { err, ok } from "../../shared/result.js"
import type { Result } from "../../shared/result.js"
import type { PlayerId, Seat } from "../../shared/seat.js"
import { hasEffect } from "./cards.js"
import type { MauMauErrorCode } from "./errors.js"
import { HAND_SIZE, PLAYER_COUNTS, withEvents } from "./model.js"
import type { MauMauGame } from "./model.js"

const flipStart = (
  stock: readonly Card[],
  random: RandomSource
): { readonly top: Card; readonly rest: readonly Card[] } => {
  let pile = stock
  for (;;) {
    const [top, ...rest] = pile
    if (!top) throw new Error("Baralho sem carta inicial")
    if (!hasEffect(top)) return { top, rest }
    pile = shuffle([...rest, top], random)
  }
}

export const startGame = (
  seats: readonly Seat[],
  starterId: PlayerId,
  random: RandomSource
): Result<MauMauGame, MauMauErrorCode> => {
  if (!(PLAYER_COUNTS as readonly number[]).includes(seats.length)) {
    return err("MAU_MAU_PLAYER_COUNT")
  }
  const deck = shuffle(createFullDeck(), random)
  const players = seats.map((seat, index) => ({
    id: seat.id,
    hand: deck.slice(index * HAND_SIZE, (index + 1) * HAND_SIZE),
    status: "playing" as const,
  }))
  const { top, rest } = flipStart(deck.slice(seats.length * HAND_SIZE), random)
  const game: MauMauGame = {
    nicknames: Object.fromEntries(seats.map((seat) => [seat.id, seat.nickname])),
    players,
    starterId,
    stock: rest,
    discard: [top],
    suit: suitOf(top),
    penalty: 0,
    skippedId: null,
    idleTurns: 0,
    turn: { number: 1, playerId: starterId, stage: "start", drawn: null },
    events: [],
    endReason: null,
    winnerId: null,
  }
  return ok(withEvents(game, { type: "dealt", top }))
}
