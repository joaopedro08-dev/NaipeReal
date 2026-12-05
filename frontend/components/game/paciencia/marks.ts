import type { Destination } from "@/lib/game/domain/paciencia/types"
import type { Card } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

export interface BoardMarks {
  readonly selected: Card | null
  readonly sequence: readonly Card[]
  readonly targets: readonly Destination[]
  readonly hintCard: Card | null
  readonly hintTarget: Destination | null
  readonly hintStock: boolean
}

export interface BoardHandlers {
  readonly onCard: (card: Card, column?: number) => void
  readonly onDestination: (to: Destination) => void
  readonly onDraw: () => void
}

export const PRESSABLE =
  "block w-full rounded-[0.4rem] text-left outline-none focus-visible:ring-[3px] focus-visible:ring-sky-400 disabled:cursor-default lg:rounded-lg"

export const markClass = (marks: BoardMarks, card: Card): string =>
  cn(
    marks.sequence.includes(card) && "ring-[3px] ring-sky-400",
    marks.hintCard === card && "hint-best"
  )
