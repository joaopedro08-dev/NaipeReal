import type { Card, PlayerId, Suit } from "@/lib/game/domain/types"

export type Destination = "foundation" | number
export type PacienciaOutcome = "won" | "gaveUp" | "left"

export type PacienciaAction =
  | { readonly type: "move"; readonly card: Card; readonly to: Destination }
  | { readonly type: "draw" }
  | { readonly type: "undo" }
  | { readonly type: "complete" }
  | { readonly type: "giveUp" }

export interface PacienciaColumn {
  readonly hidden: number
  readonly cards: readonly Card[]
}

export interface PacienciaState {
  readonly kind: "paciencia"
  readonly playerId: PlayerId
  readonly nickname: string
  readonly turnNumber: number
  readonly columns: readonly PacienciaColumn[]
  readonly stockCount: number
  readonly wasteCount: number
  readonly wasteTop: Card | null
  readonly foundations: Readonly<Record<Suit, number>>
  readonly moveCount: number
  readonly targets: Readonly<Partial<Record<Card, readonly Destination[]>>>
  readonly moves: {
    readonly draw: boolean
    readonly undo: boolean
    readonly complete: boolean
    readonly giveUp: boolean
  }
  readonly stuck: boolean
  readonly outcome: PacienciaOutcome | null
}

export interface PacienciaHints {
  readonly kind: "paciencia"
  readonly suggestion: {
    readonly action: PacienciaAction
    readonly sentence: string
  } | null
}
