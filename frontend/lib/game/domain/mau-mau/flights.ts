import type { MauMauState } from "@/lib/game/domain/mau-mau/types"
import {
  DECK_ANCHOR,
  HAND_ANCHOR,
  playerAnchor,
} from "@/lib/game/domain/table-changes"
import type { CardMove } from "@/lib/game/domain/table-changes"
import type { PlayerId } from "@/lib/game/domain/types"

export const DISCARD_ANCHOR = "discard"

const MAX_DRAW_FLIGHTS = 8

const handSizeOf = (game: MauMauState, playerId: PlayerId): number =>
  game.players.find((player) => player.id === playerId)?.handSize ?? 0

const playMoves = (
  previous: MauMauState,
  next: MauMauState,
  viewerId: PlayerId
): readonly CardMove[] => {
  if (next.discardTop === previous.discardTop) return []
  const mine = previous.hand.includes(next.discardTop)
  const actor = mine
    ? viewerId
    : next.players.find(
        (player) =>
          player.id !== viewerId &&
          handSizeOf(previous, player.id) > player.handSize
      )?.id
  if (actor === undefined) return []
  return [
    {
      card: next.discardTop,
      from: mine ? HAND_ANCHOR : playerAnchor(actor),
      to: DISCARD_ANCHOR,
    },
  ]
}

const drawMoves = (
  previous: MauMauState,
  next: MauMauState,
  viewerId: PlayerId
): readonly CardMove[] => {
  const received = next.hand.filter((card) => !previous.hand.includes(card))
  const mine = received.map((card): CardMove => ({
    card,
    from: DECK_ANCHOR,
    to: HAND_ANCHOR,
  }))
  const others = next.players
    .filter((player) => player.id !== viewerId)
    .flatMap((player) =>
      Array.from(
        {
          length: Math.min(
            Math.max(0, player.handSize - handSizeOf(previous, player.id)),
            MAX_DRAW_FLIGHTS
          ),
        },
        (): CardMove => ({
          card: null,
          from: DECK_ANCHOR,
          to: playerAnchor(player.id),
        })
      )
    )
  return [...mine, ...others]
}

export const describeMauMauMoves = (
  previous: MauMauState,
  next: MauMauState,
  viewerId: PlayerId
): readonly CardMove[] => [
  ...playMoves(previous, next, viewerId),
  ...drawMoves(previous, next, viewerId),
]
