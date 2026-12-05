"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { PacienciaColumns } from "@/components/game/paciencia/paciencia-columns"
import {
  PacienciaDock,
  StuckNotice,
} from "@/components/game/paciencia/paciencia-dock"
import { PacienciaHeader } from "@/components/game/paciencia/paciencia-header"
import { PacienciaMenu } from "@/components/game/paciencia/paciencia-menu"
import { PacienciaTopRow } from "@/components/game/paciencia/paciencia-top-row"
import type {
  BoardHandlers,
  BoardMarks,
} from "@/components/game/paciencia/marks"
import { useCardMotion } from "@/components/game/paciencia/use-card-motion"
import { useFocusReturn } from "@/components/game/paciencia/use-focus-return"
import { MatchCountdown } from "@/components/game/table/match-countdown"
import { useSecondsLeft } from "@/components/game/table/turn-timer"
import { useActionCommands } from "@/components/game/table/use-action-commands"
import {
  decideTap,
  sequenceFrom,
  targetsOf,
} from "@/lib/game/domain/paciencia/guide"
import type {
  PacienciaAction,
  PacienciaHints,
  PacienciaState,
} from "@/lib/game/domain/paciencia/types"
import type { Card, RoomState } from "@/lib/game/domain/types"
import {
  readHintsPreference,
  subscribeToHintsPreference,
  writeHintsPreference,
} from "@/lib/game/infrastructure/hints-preference"
import { gameSession } from "@/lib/game/session"

interface AtTurn<Value> {
  readonly turn: number
  readonly value: Value
}

const useTurnScoped = <Value,>(turn: number) => {
  const [entry, setEntry] = useState<AtTurn<Value> | null>(null)
  const value = entry?.turn === turn ? entry.value : null
  const set = (next: Value | null) =>
    setEntry(next === null ? null : { turn, value: next })
  return [value, set] as const
}

const enabledByDefault = (): boolean => true

export function PacienciaScreen({
  room,
  game,
}: {
  room: RoomState
  game: PacienciaState
}) {
  const turn = game.turnNumber
  const commands = useActionCommands<PacienciaAction>(turn)
  const [selected, setSelected] = useTurnScoped<Card>(turn)
  const [notice, setNotice] = useTurnScoped<string>(turn)
  const [hint, setHint] =
    useTurnScoped<NonNullable<PacienciaHints["suggestion"]>>(turn)
  const hintsEnabled = useSyncExternalStore(
    subscribeToHintsPreference,
    readHintsPreference,
    enabledByDefault
  )
  const secondsToStart = useSecondsLeft(room.matchStartsAt) ?? 0
  const board = useRef<HTMLDivElement>(null)
  const { capture, shake } = useCardMotion(board, turn)
  const screen = useRef<HTMLDivElement>(null)
  const rememberFocus = useFocusReturn(
    screen,
    !commands.busy && secondsToStart <= 0
  )

  useEffect(() => {
    if (!selected) return
    const cancel = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null)
    }
    window.addEventListener("keydown", cancel)
    return () => window.removeEventListener("keydown", cancel)
  })

  const act = (action: PacienciaAction) => {
    rememberFocus()
    capture()
    setSelected(null)
    setNotice(null)
    commands.perform(action)
  }

  const handlers: BoardHandlers = {
    onDraw: () => act({ type: "draw" }),
    onDestination: (to) => {
      if (selected) act({ type: "move", card: selected, to })
    },
    onCard: (card, column) => {
      if (
        selected &&
        column !== undefined &&
        targetsOf(game, selected).includes(column)
      ) {
        return act({ type: "move", card: selected, to: column })
      }
      if (selected === card) return setSelected(null)
      const decision = decideTap(game, card)
      if (decision.kind === "move")
        return act({ type: "move", card, to: decision.to })
      setSelected(decision.kind === "choose" ? card : null)
      setNotice(decision.kind === "blocked" ? decision.message : null)
      if (decision.kind === "blocked") shake(card)
    },
  }

  const askHint = async () => {
    setSelected(null)
    setNotice(null)
    const answer = await gameSession.fetchHints()
    if (answer?.kind !== "paciencia") return
    if (answer.suggestion) return setHint(answer.suggestion)
    setNotice("Não há jogada que avance a partida.")
  }

  const suggested = hint?.action
  const marks: BoardMarks = {
    selected,
    sequence: sequenceFrom(game, selected),
    targets: targetsOf(game, selected),
    hintCard: suggested?.type === "move" ? suggested.card : null,
    hintTarget: suggested?.type === "move" ? suggested.to : null,
    hintStock: suggested?.type === "draw",
  }
  const message =
    commands.refusal ??
    notice ??
    (selected
      ? "Toque num destino aceso, ou na mesma carta para cancelar."
      : null) ??
    hint?.sentence ??
    null
  const waiting = secondsToStart > 0

  return (
    <div ref={screen} className="flex h-dvh flex-col">
      <PacienciaHeader
        room={room}
        game={game}
        menu={
          <PacienciaMenu
            room={room}
            hintsEnabled={hintsEnabled}
            onHintsChange={writeHintsPreference}
          />
        }
      />

      <main
        tabIndex={0}
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto outline-none focus-visible:ring-1 focus-visible:ring-felt-line/50"
      >
        <div
          ref={board}
          className="mx-auto flex w-full max-w-[46rem] flex-col gap-3 px-2 pt-3 pb-6 sm:gap-5 sm:px-4 short:max-w-[26rem] short:gap-2 short:pt-2"
        >
          <PacienciaTopRow
            game={game}
            marks={marks}
            disabled={commands.busy || waiting}
            handlers={handlers}
          />
          <PacienciaColumns
            game={game}
            marks={marks}
            disabled={commands.busy || waiting}
            handlers={handlers}
          />
        </div>
      </main>

      <footer className="hairline shrink-0 border-t bg-felt-abyss/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex w-full max-w-[46rem] flex-col gap-2">
          <p
            role="status"
            className="min-h-5 text-center text-sm text-felt-muted empty:hidden"
          >
            {message}
          </p>
          {game.stuck && !waiting && <StuckNotice />}
          <PacienciaDock
            game={game}
            busy={commands.busy || waiting}
            hintsOn={room.hintsAllowed && hintsEnabled}
            onHint={() => void askHint()}
            onAction={act}
          />
        </div>
      </footer>

      {waiting && <MatchCountdown seconds={secondsToStart} />}
    </div>
  )
}
