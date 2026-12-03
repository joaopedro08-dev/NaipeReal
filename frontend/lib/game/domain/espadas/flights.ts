import type { EspadasState } from "@/lib/game/domain/espadas/types"
import { HAND_ANCHOR, playerAnchor } from "@/lib/game/domain/table-changes"
import type { CardMove } from "@/lib/game/domain/table-changes"
import type { PlayerId } from "@/lib/game/domain/types"

export const trickAnchor = (playerId: PlayerId): string => `trick:${playerId}`

const playMoves = (
  previous: EspadasState,
  next: EspadasState,
  viewerId: PlayerId
): readonly CardMove[] =>
  next.trick
    .filter((play) => !previous.trick.some((shown) => shown.card === play.card))
    .map((play) => ({
      card: play.card,
      from:
        play.playerId === viewerId ? HAND_ANCHOR : playerAnchor(play.playerId),
      to: trickAnchor(play.playerId),
    }))

const collectMoves = (
  previous: EspadasState,
  next: EspadasState
): readonly CardMove[] => {
  const summary = next.lastTrick
  const collected =
    next.trick.length === 0 &&
    previous.trick.length > 0 &&
    summary !== null &&
    summary.number !== previous.lastTrick?.number
  if (!collected) return []
  return previous.trick.map((play) => ({
    card: play.card,
    from: trickAnchor(play.playerId),
    to: playerAnchor(summary.winnerId),
  }))
}

export const describeEspadasMoves = (
  previous: EspadasState,
  next: EspadasState,
  viewerId: PlayerId
): readonly CardMove[] => [
  ...playMoves(previous, next, viewerId),
  ...collectMoves(previous, next),
]

export const dealsNewHand = (
  previous: EspadasState,
  next: EspadasState
): boolean => next.handNumber !== previous.handNumber
