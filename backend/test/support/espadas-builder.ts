import type { Card } from "../../src/domain/cards/card.js"
import type {
  EspadasGame,
  PendingStep,
  Phase,
  Scores,
  TeamIndex,
  TrickPlay,
} from "../../src/domain/games/espadas/model.js"

interface EspadasPlayerSpec {
  readonly hand?: readonly Card[]
  readonly bid?: number | null
  readonly tricks?: number
}

interface EspadasSpec {
  readonly players?: Readonly<Record<string, EspadasPlayerSpec>>
  readonly phase?: Phase
  readonly currentPlayerId?: string
  readonly dealerId?: string
  readonly trick?: readonly TrickPlay[]
  readonly spadesBroken?: boolean
  readonly played?: readonly Card[]
  readonly pending?: PendingStep | null
  readonly scores?: Scores
  readonly bags?: Scores
  readonly handNumber?: number
  readonly handActed?: boolean
  readonly idleHands?: number
}

const IDS = ["p0", "p1", "p2", "p3"] as const

export const buildEspadas = (spec: EspadasSpec = {}): EspadasGame => {
  const specs = spec.players ?? {}
  return {
    nicknames: Object.fromEntries(IDS.map((id) => [id, id.toUpperCase()])),
    players: IDS.map((id, seat) => ({
      id,
      team: (seat % 2) as TeamIndex,
      hand: specs[id]?.hand ?? [],
      bid: specs[id]?.bid ?? null,
      tricks: specs[id]?.tricks ?? 0,
    })),
    scores: spec.scores ?? [0, 0],
    deficits: [0, 0],
    bags: spec.bags ?? [0, 0],
    handActed: spec.handActed ?? true,
    idleHands: spec.idleHands ?? 0,
    handNumber: spec.handNumber ?? 1,
    dealerId: spec.dealerId ?? "p3",
    phase: spec.phase ?? "playing",
    currentPlayerId: spec.currentPlayerId ?? "p0",
    trick: spec.trick ?? [],
    spadesBroken: spec.spadesBroken ?? false,
    played: spec.played ?? [],
    pending: spec.pending ?? null,
    step: 1,
    events: [],
    lastTrick: null,
    lastHand: null,
    winnerTeam: null,
    endReason: null,
  }
}

export const allEspadasCards = (game: EspadasGame): readonly Card[] => [
  ...game.players.flatMap((player) => player.hand),
  ...game.played,
]
