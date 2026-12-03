"use client"

import { forwardRef } from "react"

import { CardFace } from "@/components/game/cards/card-face"
import { SuitIcon } from "@/components/game/cards/card-face"
import {
  currentWinnerId,
  labelOf,
  suitName,
} from "@/lib/game/domain/espadas/guide"
import { trickAnchor } from "@/lib/game/domain/espadas/flights"
import type { EspadasState } from "@/lib/game/domain/espadas/types"
import { cardName } from "@/lib/game/domain/cards"
import type { PlayerId } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const SLOT_BOX = "h-[4.5rem] w-14 lg:h-20"

const SLOT_PLACES = [
  "bottom-0 left-1/2 -translate-x-1/2",
  "top-1/2 left-0 -translate-y-1/2",
  "top-0 left-1/2 -translate-x-1/2",
  "top-1/2 right-0 -translate-y-1/2",
] as const

function Slot({
  game,
  playerId,
  place,
  viewerId,
  winnerId,
}: {
  game: EspadasState
  playerId: PlayerId
  place: string
  viewerId: PlayerId
  winnerId: PlayerId | null
}) {
  const play = game.trick.find((entry) => entry.playerId === playerId)
  const order = play ? game.trick.indexOf(play) : 0
  const opens =
    !play &&
    game.trick.length === 0 &&
    game.leaderId === playerId &&
    game.phase === "playing" &&
    game.endReason === null &&
    !game.betweenHands
  const winning = game.collecting && winnerId === playerId
  const label = labelOf(game, playerId, viewerId)
  return (
    <div
      data-anchor={trickAnchor(playerId)}
      className={cn("absolute", place, SLOT_BOX)}
      style={{ zIndex: order + 1 }}
    >
      <div
        data-landing
        className={cn(
          "relative size-full rounded-lg transition-[opacity,transform,box-shadow] duration-300",
          !play && "border-2 border-dashed border-felt-line/70 bg-felt-deep/20",
          opens && "border-gold/80",
          game.collecting && !winning && "scale-95 opacity-55",
          winning && "z-10 scale-110 shadow-[0_0_0_3px_var(--gold)]"
        )}
      >
        {play && (
          <div
            data-card-ids={play.card}
            role="img"
            aria-label={`${label}: ${cardName(play.card)}`}
          >
            <CardFace card={play.card} size="pile" />
          </div>
        )}
        {opens && (
          <span className="absolute inset-0 grid place-items-center text-[0.65rem] font-semibold text-gold">
            abre
          </span>
        )}
      </div>
    </div>
  )
}

export const TrickArea = forwardRef<
  HTMLDivElement,
  { game: EspadasState; viewerId: PlayerId; dropping: boolean }
>(function TrickArea({ game, viewerId, dropping }, ref) {
  const winnerId = currentWinnerId(game)
  const order = game.players.findIndex((player) => player.id === viewerId)
  const seats = [0, 1, 2, 3].map(
    (offset) => game.players[(Math.max(order, 0) + offset) % 4]
  )
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        ref={ref}
        role="group"
        aria-label="Vaza em andamento"
        className={cn(
          "relative h-44 w-full max-w-[11rem] rounded-2xl transition-shadow duration-200 lg:h-48",
          dropping && "shadow-[0_0_0_3px_var(--gold)]"
        )}
      >
        {seats.map((seat, index) =>
          seat ? (
            <Slot
              key={seat.id}
              game={game}
              playerId={seat.id}
              place={SLOT_PLACES[index] as string}
              viewerId={viewerId}
              winnerId={winnerId}
            />
          ) : null
        )}
      </div>
      <p className="flex min-h-5 items-center gap-1.5 text-xs text-felt-muted">
        {game.ledSuit !== null && game.trick.length > 0 ? (
          <>
            <span
              aria-hidden
              className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-playing-card"
            >
              <SuitIcon suit={game.ledSuit} className="size-3" />
            </span>
            Naipe da vaza: {suitName(game.ledSuit)}
          </>
        ) : null}
      </p>
    </div>
  )
})
