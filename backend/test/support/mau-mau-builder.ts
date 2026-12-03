import { suitOf } from "../../src/domain/cards/card.js"
import type { Card, Suit } from "../../src/domain/cards/card.js"
import type {
  MauMauGame,
  MauMauTurn,
  PlayerStatus,
} from "../../src/domain/games/mau-mau/model.js"

interface MauMauPlayerSpec {
  readonly hand?: readonly Card[]
  readonly status?: PlayerStatus
}

interface MauMauSpec {
  readonly players: Readonly<Record<string, MauMauPlayerSpec>>
  readonly stock?: readonly Card[]
  readonly discard?: readonly Card[]
  readonly suit?: Suit
  readonly penalty?: number
  readonly skippedId?: string | null
  readonly idleTurns?: number
  readonly turn?: Partial<MauMauTurn>
}

export const buildMauMau = (spec: MauMauSpec): MauMauGame => {
  const ids = Object.keys(spec.players)
  const first = ids[0] as string
  const discard = spec.discard ?? ["5H"]
  return {
    nicknames: Object.fromEntries(ids.map((id) => [id, id.toUpperCase()])),
    players: ids.map((id) => ({
      id,
      hand: spec.players[id]?.hand ?? [],
      status: spec.players[id]?.status ?? "playing",
    })),
    starterId: first,
    stock: spec.stock ?? ["2C", "3C", "4C", "6C", "9D", "10D"],
    discard,
    suit: spec.suit ?? suitOf(discard.at(-1) as Card),
    penalty: spec.penalty ?? 0,
    skippedId: spec.skippedId ?? null,
    idleTurns: spec.idleTurns ?? 0,
    turn: { number: 1, playerId: first, stage: "start", drawn: null, ...spec.turn },
    events: [],
    endReason: null,
    winnerId: null,
  }
}

export const allMauMauCards = (game: MauMauGame): readonly Card[] => [
  ...game.players.flatMap((player) => player.hand),
  ...game.stock,
  ...game.discard,
]
