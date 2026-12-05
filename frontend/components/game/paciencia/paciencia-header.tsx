"use client"

import { Move, Timer } from "lucide-react"

import { useElapsed } from "@/components/game/paciencia/use-elapsed"
import { PlayerAvatar } from "@/components/game/room/player-avatar"
import {
  cardsOnFoundations,
  DECK_TOTAL,
  describeMoves,
  formatElapsed,
} from "@/lib/game/domain/paciencia/guide"
import type { PacienciaState } from "@/lib/game/domain/paciencia/types"
import type { RoomState } from "@/lib/game/domain/types"

export function PacienciaHeader({
  room,
  game,
  menu,
}: {
  room: RoomState
  game: PacienciaState
  menu: React.ReactNode
}) {
  const seconds = useElapsed(room.matchStartsAt, room.matchEndedAt)
  const time = formatElapsed(seconds)
  const placed = cardsOnFoundations(game)

  return (
    <header className="hairline relative z-10 shrink-0 border-b bg-felt-abyss/95 backdrop-blur-md">
      <div className="flex h-14 items-center gap-2.5 px-3">
        <PlayerAvatar playerId={game.playerId} nickname={game.nickname} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-heading text-[1.05rem] leading-tight font-semibold">
            Paciência
          </h1>
          <p className="truncate text-xs text-felt-muted">
            Fundações {placed}/{DECK_TOTAL}
          </p>
        </div>
        <p
          data-moves={game.moveCount}
          aria-label={describeMoves(game.moveCount)}
          className="flex items-center gap-1 rounded-full bg-felt-deep px-2.5 py-1 font-mono text-sm font-semibold tabular-nums ring-1 ring-felt-line/60"
        >
          <Move aria-hidden className="size-3.5 text-gold" />
          {game.moveCount}
        </p>
        <p
          role="timer"
          aria-label={`Tempo de partida: ${time}`}
          className="flex items-center gap-1 rounded-full bg-felt-deep px-2.5 py-1 font-mono text-sm font-semibold tabular-nums ring-1 ring-felt-line/60"
        >
          <Timer aria-hidden className="size-3.5 text-gold" />
          {time}
        </p>
        {menu}
      </div>
    </header>
  )
}
