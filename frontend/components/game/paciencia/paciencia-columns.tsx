"use client"

import type {
  BoardHandlers,
  BoardMarks,
} from "@/components/game/paciencia/marks"
import { markClass, PRESSABLE } from "@/components/game/paciencia/marks"
import {
  PatienceBack,
  PatienceFace,
  SLOT,
} from "@/components/game/paciencia/patience-card"
import { suitOf } from "@/lib/game/domain/cards"
import {
  cardLabel,
  columnLabel,
  destinationLabel,
} from "@/lib/game/domain/paciencia/guide"
import type {
  PacienciaColumn,
  PacienciaState,
} from "@/lib/game/domain/paciencia/types"
import { cn } from "@/lib/utils"

const HIDDEN_STEP = "max(0.55rem, 14%)"
const OPEN_STEP = "max(1.75rem, 36%)"

const overlap = (index: number, hidden: number): React.CSSProperties =>
  index === 0
    ? {}
    : { marginTop: `calc(${index <= hidden ? HIDDEN_STEP : OPEN_STEP} - 140%)` }

function Column({
  game,
  column,
  index,
  marks,
  disabled,
  handlers,
}: {
  game: PacienciaState
  column: PacienciaColumn
  index: number
  marks: BoardMarks
  disabled: boolean
  handlers: BoardHandlers
}) {
  const open = marks.targets.includes(index)
  const hinted = marks.hintTarget === index
  const last = column.cards.at(-1)
  const highlight = cn(
    open && "ring-[3px] ring-gold motion-safe:animate-pulse",
    !open && hinted && "hint-possible"
  )

  return (
    <ul
      aria-label={columnLabel(game, index)}
      data-column={index}
      data-hidden={column.hidden}
      className="flex min-w-0 flex-col"
    >
      {column.cards.length === 0 && (
        <li>
          {open && marks.selected ? (
            <button
              type="button"
              disabled={disabled}
              aria-label={destinationLabel(game, index, suitOf(marks.selected))}
              onClick={() => handlers.onDestination(index)}
              className={cn(PRESSABLE, SLOT, "bg-gold/15", highlight)}
            />
          ) : (
            <span
              aria-hidden
              className={cn(
                SLOT,
                "border-2 border-dashed border-felt-line/60",
                highlight
              )}
            />
          )}
        </li>
      )}
      {Array.from({ length: column.hidden }, (_, position) => (
        <li
          key={`fechada-${position}`}
          aria-hidden
          style={overlap(position, column.hidden)}
        >
          <PatienceBack />
        </li>
      ))}
      {column.cards.map((card, position) => (
        <li key={card} style={overlap(column.hidden + position, column.hidden)}>
          <button
            type="button"
            data-flip-id={card}
            data-card={card}
            aria-label={
              open && marks.selected && card === last
                ? destinationLabel(game, index, suitOf(marks.selected))
                : cardLabel(game, card)
            }
            aria-pressed={marks.selected === card}
            disabled={disabled}
            onClick={() => handlers.onCard(card, index)}
            className={cn(
              PRESSABLE,
              "relative",
              markClass(marks, card),
              card === last && highlight
            )}
          >
            <PatienceFace card={card} />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function PacienciaColumns({
  game,
  marks,
  disabled,
  handlers,
}: {
  game: PacienciaState
  marks: BoardMarks
  disabled: boolean
  handlers: BoardHandlers
}) {
  return (
    <div className="grid grid-cols-7 items-start gap-1 sm:gap-2">
      {game.columns.map((column, index) => (
        <Column
          key={index}
          game={game}
          column={column}
          index={index}
          marks={marks}
          disabled={disabled}
          handlers={handlers}
        />
      ))}
    </div>
  )
}
