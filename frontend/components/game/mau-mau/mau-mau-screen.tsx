"use client"

import { useRef, useState } from "react"
import { m } from "framer-motion"

import { MauMauHand } from "@/components/game/mau-mau/mau-mau-hand"
import { MauMauMenu } from "@/components/game/mau-mau/mau-mau-menu"
import { MauMauTable } from "@/components/game/mau-mau/mau-mau-table"
import { useMauMauEffects } from "@/components/game/mau-mau/use-mau-mau-effects"
import { CardFlights } from "@/components/game/table/card-flights"
import { HistoryList } from "@/components/game/table/history-list"
import { MatchCountdown } from "@/components/game/table/match-countdown"
import { MatchHeader } from "@/components/game/table/match-header"
import { TurnBanner } from "@/components/game/table/turn-banner"
import { useSecondsLeft } from "@/components/game/table/turn-timer"
import { useActionCommands } from "@/components/game/table/use-action-commands"
import { useHints } from "@/components/game/table/use-hints"
import { describeTurn, nicknameOf } from "@/lib/game/domain/mau-mau/guide"
import type { MauMauAction, MauMauState } from "@/lib/game/domain/mau-mau/types"
import type { RoomState } from "@/lib/game/domain/types"

export function MauMauScreen({
  room,
  game,
}: {
  room: RoomState
  game: MauMauState
}) {
  const isMyTurn = game.currentPlayerId === room.viewerId
  const { allowed, enabled, setEnabled, hints } = useHints(
    room,
    isMyTurn,
    "mau-mau"
  )
  const commands = useActionCommands<MauMauAction>(game.turnNumber)
  useMauMauEffects(game, room.viewerId, room.matchStartsAt)
  const secondsToStart = useSecondsLeft(room.matchStartsAt, room.pausedAt) ?? 0
  const discardRef = useRef<HTMLDivElement>(null)
  const [dropping, setDropping] = useState(false)
  const [lastEvent] = game.history

  return (
    <div className="flex h-dvh flex-col">
      <MatchHeader
        room={room}
        actorId={game.currentPlayerId}
        actorName={nicknameOf(game, game.currentPlayerId)}
        title={describeTurn(game, room.viewerId)}
        highlight={isMyTurn}
        lastEvent={lastEvent}
        menu={
          <MauMauMenu
            room={room}
            game={game}
            hints={hints}
            hintsEnabled={enabled}
            onHintsChange={setEnabled}
          />
        }
      />

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_20rem] short:grid-cols-[minmax(0,1fr)_22rem] short:grid-rows-1">
        <m.main
          layoutScroll
          tabIndex={0}
          className="flex min-h-0 flex-col gap-3 overflow-y-auto p-3 outline-none focus-visible:ring-1 focus-visible:ring-felt-line/50 lg:col-start-1 lg:row-start-1"
        >
          <MauMauTable
            room={room}
            game={game}
            discardRef={discardRef}
            dropping={dropping}
            canDraw={isMyTurn && game.moves.draw && !commands.busy}
            onDraw={() => commands.perform({ type: "draw" })}
          />
        </m.main>

        <MauMauHand
          game={game}
          viewerId={room.viewerId}
          hints={hints}
          hintsOn={allowed && enabled}
          busy={commands.busy}
          refusal={commands.refusal}
          discardRef={discardRef}
          onDropping={setDropping}
          onAction={commands.perform}
        />

        <aside
          aria-label="Histórico da partida"
          className="hairline hidden min-h-0 overflow-y-auto border-l bg-felt-abyss/80 p-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:block short:hidden [&_.text-muted-foreground]:text-felt-muted"
        >
          <h2 className="mb-3 font-heading text-base font-semibold">
            Histórico da partida
          </h2>
          <HistoryList history={game.history} />
        </aside>
      </div>

      {isMyTurn && secondsToStart === 0 && game.endReason === null && (
        <TurnBanner turnNumber={game.turnNumber} />
      )}
      <CardFlights />
      {secondsToStart > 0 && <MatchCountdown seconds={secondsToStart} />}
    </div>
  )
}
