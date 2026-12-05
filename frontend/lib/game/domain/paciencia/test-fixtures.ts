import type { PacienciaState } from "@/lib/game/domain/paciencia/types"

export const buildPaciencia = (
  changes: Partial<PacienciaState> = {}
): PacienciaState => ({
  kind: "paciencia",
  playerId: "eu",
  nickname: "Ana",
  turnNumber: 1,
  columns: Array.from({ length: 7 }, () => ({ hidden: 0, cards: [] })),
  stockCount: 24,
  wasteCount: 0,
  wasteTop: null,
  foundations: { C: 0, D: 0, H: 0, S: 0 },
  moveCount: 0,
  targets: {},
  moves: { draw: true, undo: false, complete: false, giveUp: true },
  stuck: false,
  outcome: null,
  ...changes,
})
