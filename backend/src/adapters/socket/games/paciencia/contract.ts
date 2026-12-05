import type { PacienciaAction } from "../../../../domain/games/paciencia/actions.js"
import type { AdviceReason } from "../../../../domain/games/paciencia/analysis.js"
import type { PacienciaView } from "../../../../domain/games/paciencia/player-view.js"

export type PacienciaStateDto = { readonly kind: "paciencia" } & Omit<PacienciaView, "viewerId">

export interface PacienciaSuggestionDto {
  readonly action: PacienciaAction
  readonly reason: AdviceReason | "draw"
  readonly sentence: string
}

export interface PacienciaHintsDto {
  readonly kind: "paciencia"
  readonly suggestion: PacienciaSuggestionDto | null
}
