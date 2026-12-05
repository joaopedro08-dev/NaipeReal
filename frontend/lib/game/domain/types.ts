import type {
  BlackjackAction,
  BlackjackHints,
  BlackjackState,
} from "@/lib/game/domain/blackjack/types"
import type {
  CachetaAction,
  CachetaHints,
  CachetaState,
} from "@/lib/game/domain/cacheta/types"
import type {
  EspadasAction,
  EspadasHints,
  EspadasState,
} from "@/lib/game/domain/espadas/types"
import type {
  MauMauAction,
  MauMauHints,
  MauMauState,
} from "@/lib/game/domain/mau-mau/types"
import type {
  PacienciaAction,
  PacienciaHints,
  PacienciaState,
} from "@/lib/game/domain/paciencia/types"
import type {
  PokerAction,
  PokerHints,
  PokerState,
} from "@/lib/game/domain/poker/types"
import type {
  TresTrincasHints,
  TresTrincasState,
  TrincaAction,
} from "@/lib/game/domain/tres-trincas/types"
import type {
  TrucoAction,
  TrucoHints,
  TrucoState,
} from "@/lib/game/domain/truco/types"

export const RANKS = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
] as const
export const SUITS = ["C", "D", "H", "S"] as const

export type Rank = (typeof RANKS)[number]
export type Suit = (typeof SUITS)[number]
export type Card = `${Rank}${Suit}`
export type PlayerId = string
export type GameId =
  | "rouba-monte"
  | "truco-paulista"
  | "truco-mineiro"
  | "tres-trincas"
  | "poker-texas-holdem"
  | "cacheta"
  | "blackjack"
  | "mau-mau"
  | "espadas"
  | "paciencia"

export type TurnAction =
  | {
      readonly type: "capture"
      readonly card: Card
      readonly tableCards: readonly Card[]
    }
  | { readonly type: "stack"; readonly card: Card }
  | {
      readonly type: "steal"
      readonly card: Card
      readonly targetId: PlayerId
    }
  | { readonly type: "discard"; readonly card: Card }
  | { readonly type: "draw" }

export type TurnActionKind = TurnAction["type"]

export type GameEndReason = "noPlaysLeft" | "handsEmpty" | "abandoned"
export type RoomStatus = "lobby" | "playing" | "finished"

export interface RoomPlayer {
  readonly id: PlayerId
  readonly nickname: string
  readonly connected: boolean
  readonly reconnectDeadlineAt?: number | null
}

export interface GamePlayer {
  readonly id: PlayerId
  readonly nickname: string
  readonly handSize: number
  readonly pileSize: number
  readonly pileTop: Card | null
}

export interface BiggestSteal {
  readonly thief: string
  readonly target: string
  readonly count: number
}

export interface Comeback {
  readonly team: 0 | 1
  readonly deficit: number
}

export interface GameState {
  readonly kind: "rouba-monte"
  readonly hand: readonly Card[]
  readonly table: readonly Card[]
  readonly deckSize: number
  readonly players: readonly GamePlayer[]
  readonly currentPlayerId: PlayerId
  readonly turnNumber: number
  readonly drewThisTurn: boolean
  readonly endReason: GameEndReason | null
  readonly winnerIds: readonly PlayerId[]
  readonly biggestSteal: BiggestSteal | null
  readonly history: readonly string[]
}

export type StartProblem =
  "GAME_ALREADY_STARTED" | "NOT_ENOUGH_PLAYERS" | "TEAMS_UNBALANCED"

export interface RoomState {
  readonly code: string
  readonly version: number
  readonly gameId: GameId
  readonly status: RoomStatus
  readonly hostId: PlayerId | null
  readonly viewerId: PlayerId
  readonly canStart: boolean
  readonly startProblem: StartProblem | null
  readonly players: readonly RoomPlayer[]
  readonly teams: readonly (readonly PlayerId[])[] | null
  readonly hintsAllowed: boolean
  readonly recentGames: readonly GameId[]
  readonly matchWins?: Readonly<Record<PlayerId, number>>
  readonly turnDurationMs: number | null
  readonly turnDurationSeconds: 15 | 30 | 60 | null
  readonly turnDeadlineAt: number | null
  readonly matchStartsAt: number | null
  readonly matchEndedAt: number | null
  readonly pausedUntil: number | null
  readonly pausedAt: number | null
  readonly pauseEndsAt: number | null
  readonly serverNow: number
  readonly game:
    | GameState
    | TrucoState
    | TresTrincasState
    | PokerState
    | CachetaState
    | BlackjackState
    | MauMauState
    | EspadasState
    | PacienciaState
    | null
}

export interface SuggestedPlay {
  readonly action: TurnAction
  readonly sentence: string
}

export interface Hints {
  readonly kind: "rouba-monte"
  readonly plays: readonly SuggestedPlay[]
  readonly highlights: {
    readonly handCards: readonly Card[]
    readonly tableCards: readonly Card[]
    readonly piles: readonly PlayerId[]
  }
  readonly risk: {
    readonly rank: Rank
    readonly pileSize: number
    readonly unseenCards: number
    readonly sentence: string
  } | null
  readonly cardCounts: readonly {
    readonly rank: Rank
    readonly visible: number
    readonly missing: number
  }[]
}

export interface Seat {
  readonly code: string
  readonly nickname: string
  readonly playerId: PlayerId
  readonly reconnectToken: string
  readonly inviteUrl: string
}

export type AnyAction =
  | TurnAction
  | TrucoAction
  | TrincaAction
  | PokerAction
  | CachetaAction
  | BlackjackAction
  | MauMauAction
  | EspadasAction
  | PacienciaAction

export type AnyHints =
  | Hints
  | TrucoHints
  | TresTrincasHints
  | PokerHints
  | CachetaHints
  | BlackjackHints
  | MauMauHints
  | EspadasHints
  | PacienciaHints
