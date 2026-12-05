import type { Card } from "../../src/domain/cards/card.js"
import type {
  Column,
  Foundations,
  Layout,
  PacienciaGame,
} from "../../src/domain/games/paciencia/model.js"
import { COLUMN_COUNT } from "../../src/domain/games/paciencia/model.js"

interface ColumnSpec {
  readonly down?: readonly Card[]
  readonly up?: readonly Card[]
}

interface LayoutSpec {
  readonly columns?: readonly ColumnSpec[]
  readonly stock?: readonly Card[]
  readonly waste?: readonly Card[]
  readonly foundations?: Partial<Foundations>
}

export const buildLayout = (spec: LayoutSpec = {}): Layout => ({
  columns: Array.from({ length: COLUMN_COUNT }, (_, index): Column => ({
    down: spec.columns?.[index]?.down ?? [],
    up: spec.columns?.[index]?.up ?? [],
  })),
  stock: spec.stock ?? [],
  waste: spec.waste ?? [],
  foundations: { C: 0, D: 0, H: 0, S: 0, ...spec.foundations },
})

export const buildPaciencia = (
  spec: LayoutSpec = {},
  changes: Partial<PacienciaGame> = {}
): PacienciaGame => ({
  player: { id: "ana", nickname: "Ana" },
  layout: buildLayout(spec),
  history: [],
  moveCount: 0,
  turnNumber: 1,
  outcome: null,
  ...changes,
})
