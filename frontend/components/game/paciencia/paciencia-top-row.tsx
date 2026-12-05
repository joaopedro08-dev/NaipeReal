"use client"

import { RotateCcw } from "lucide-react"

import { SuitIcon } from "@/components/game/cards/card-face"
import {
  PatienceBack,
  PatienceFace,
  SLOT,
} from "@/components/game/paciencia/patience-card"
import type {
  BoardHandlers,
  BoardMarks,
} from "@/components/game/paciencia/marks"
import { markClass, PRESSABLE } from "@/components/game/paciencia/marks"
import {
  cardLabel,
  destinationLabel,
  FOUNDATION_SUITS,
  foundationLabel,
  foundationTop,
  stockLabel,
} from "@/lib/game/domain/paciencia/guide"
import type { PacienciaState } from "@/lib/game/domain/paciencia/types"
import { suitOf } from "@/lib/game/domain/cards"
import type { Suit } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const EMPTY = "border-2 border-dashed border-felt-line/70"

function Stock({
  game,
  hinted,
  disabled,
  onDraw,
}: {
  game: PacienciaState
  hinted: boolean
  disabled: boolean
  onDraw: () => void
}) {
  return (
    <button
      type="button"
      data-stock={game.stockCount}
      aria-label={stockLabel(game)}
      disabled={disabled || !game.moves.draw}
      onClick={onDraw}
      className={cn(PRESSABLE, "relative", hinted && "hint-best")}
    >
      {game.stockCount > 0 ? (
        <PatienceBack />
      ) : (
        <span className={cn(SLOT, EMPTY, "grid place-items-center")}>
          <RotateCcw aria-hidden className="size-5 text-felt-muted" />
        </span>
      )}
      <span
        aria-hidden
        className="absolute -right-1 -bottom-1 grid h-5 min-w-5 place-items-center rounded-full bg-felt-abyss px-1 font-mono text-[0.7rem] font-semibold text-gold tabular-nums ring-1 ring-gold/40"
      >
        {game.stockCount}
      </span>
    </button>
  )
}

function Waste({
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
  const card = game.wasteTop
  if (!card) {
    return (
      <span
        role="img"
        aria-label="Descarte vazio"
        className={cn(SLOT, EMPTY)}
      />
    )
  }
  return (
    <button
      type="button"
      data-flip-id={card}
      data-waste={card}
      aria-label={`Descarte: ${cardLabel(game, card)}`}
      aria-pressed={marks.selected === card}
      disabled={disabled}
      onClick={() => handlers.onCard(card)}
      className={cn(PRESSABLE, markClass(marks, card))}
    >
      <PatienceFace card={card} />
    </button>
  )
}

function Foundation({
  game,
  suit,
  marks,
  disabled,
  handlers,
}: {
  game: PacienciaState
  suit: Suit
  marks: BoardMarks
  disabled: boolean
  handlers: BoardHandlers
}) {
  const count = game.foundations[suit]
  const top = foundationTop(suit, count)
  const selected = marks.selected
  const open =
    selected !== null &&
    suitOf(selected) === suit &&
    marks.targets.includes("foundation")
  const hinted =
    marks.hintCard !== null &&
    suitOf(marks.hintCard) === suit &&
    marks.hintTarget === "foundation"
  const face = top ? (
    <span data-flip-id={top} className="block">
      <PatienceFace card={top} />
    </span>
  ) : (
    <span
      className={cn(SLOT, EMPTY, "grid place-items-center bg-felt-deep/40")}
    >
      <SuitIcon suit={suit} className="size-1/2 text-felt-muted opacity-60" />
    </span>
  )

  if (!open) {
    return (
      <span
        role="img"
        aria-label={foundationLabel(suit, count)}
        data-foundation={suit}
        data-count={count}
        className={cn("block rounded-[0.4rem]", hinted && "hint-best")}
      >
        {face}
      </span>
    )
  }

  return (
    <button
      type="button"
      data-foundation={suit}
      data-count={count}
      aria-label={destinationLabel(game, "foundation", suit)}
      disabled={disabled}
      onClick={() => handlers.onDestination("foundation")}
      className={cn(
        PRESSABLE,
        "ring-[3px] ring-gold motion-safe:animate-pulse"
      )}
    >
      {face}
    </button>
  )
}

export function PacienciaTopRow({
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
      <Stock
        game={game}
        hinted={marks.hintStock}
        disabled={disabled}
        onDraw={handlers.onDraw}
      />
      <Waste
        game={game}
        marks={marks}
        disabled={disabled}
        handlers={handlers}
      />
      <span aria-hidden />
      {FOUNDATION_SUITS.map((suit) => (
        <Foundation
          key={suit}
          game={game}
          suit={suit}
          marks={marks}
          disabled={disabled}
          handlers={handlers}
        />
      ))}
    </div>
  )
}
