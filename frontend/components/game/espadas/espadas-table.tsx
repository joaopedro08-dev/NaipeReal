"use client"

import { AnimatePresence } from "framer-motion"

import { HandResult } from "@/components/game/espadas/hand-result"
import { SeatPanel } from "@/components/game/espadas/seat-panel"
import { SpadeSeal } from "@/components/game/espadas/spade-seal"
import { tableLayout } from "@/components/game/espadas/table-layout"
import { TrickArea } from "@/components/game/espadas/trick-area"
import {
  labelOf,
  nicknameOf,
  seatsFromViewer,
  showsHandResult,
} from "@/lib/game/domain/espadas/guide"
import { sideWords } from "@/lib/game/domain/espadas/sides"
import type { EspadasState } from "@/lib/game/domain/espadas/types"
import { DECK_ANCHOR } from "@/lib/game/domain/table-changes"
import type { RoomState } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

export function EspadasTable({
  room,
  game,
  trickRef,
  dropping,
}: {
  room: RoomState
  game: EspadasState
  trickRef: React.RefObject<HTMLDivElement | null>
  dropping: boolean
}) {
  const seats = seatsFromViewer(game, room.viewerId)
  const summary = showsHandResult(game) ? game.lastHand : null
  const last = game.lastTrick
  const bidding = game.phase === "bidding"
  const layout = tableLayout(game.players.length)
  const lastWinner = last && game.trick.length === 0 && !summary && (
    <p className="text-[0.7rem] leading-tight text-felt-muted">
      Última vaza: {labelOf(game, last.winnerId, room.viewerId)} levou
    </p>
  )
  return (
    <section
      aria-label="Mesa"
      className={cn(
        "felt-table relative grid shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1fr)] grid-rows-[auto_1fr_auto] gap-2 overflow-hidden rounded-[1.75rem] p-3 shadow-[inset_0_0_2.5rem_rgb(0_0_0/0.35)] ring-4 ring-(--poker-rail) sm:gap-3 sm:p-4 lg:gap-2 lg:p-3",
        bidding ? "min-h-[16rem]" : "min-h-[26rem]"
      )}
    >
      {layout.cornerNotes && (
        <div className="col-start-1 row-start-1 flex items-start justify-center">
          <SpadeSeal broken={game.spadesBroken} />
        </div>
      )}
      <ul aria-label="Jogadores" className="contents">
        {seats.map((player, index) => (
          <SeatPanel
            key={player.id}
            game={game}
            player={player}
            mine={player.id === room.viewerId}
            connected={
              room.players.find((seated) => seated.id === player.id)
                ?.connected ?? false
            }
            className={layout.seats[index]}
          />
        ))}
      </ul>
      <div
        className={cn(
          "relative flex items-center justify-center",
          layout.center
        )}
      >
        {!layout.cornerNotes && !bidding && (
          <div className="absolute top-1/2 left-0 -translate-y-1/2">
            <SpadeSeal broken={game.spadesBroken} compact />
          </div>
        )}
        <span
          aria-hidden
          data-anchor={DECK_ANCHOR}
          className="pointer-events-none absolute top-1/2 left-1/2 h-20 w-14 -translate-x-1/2 -translate-y-1/2"
        />
        {bidding ? (
          <p className="text-center text-xs leading-snug text-felt-muted">
            Fase de lances da mão {game.handNumber}.{" "}
            {sideWords(game).contractNote}
          </p>
        ) : (
          <TrickArea
            ref={trickRef}
            game={game}
            viewerId={room.viewerId}
            dropping={dropping}
          />
        )}
      </div>
      {layout.cornerNotes && (
        <div className="col-start-3 row-start-1 flex items-start justify-center text-center">
          {lastWinner}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {last
          ? `${nicknameOf(game, last.winnerId)} levou a vaza ${last.number}.`
          : ""}
      </p>
      <AnimatePresence>
        {summary && (
          <HandResult
            key={summary.number}
            game={game}
            summary={summary}
            viewerId={room.viewerId}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
