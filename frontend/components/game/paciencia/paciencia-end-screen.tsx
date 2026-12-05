"use client"

import { PatienceFace, SLOT } from "@/components/game/paciencia/patience-card"
import { useElapsed } from "@/components/game/paciencia/use-elapsed"
import { MatchEnd, RematchControls } from "@/components/game/room/match-end"
import { useRoomCommands } from "@/components/game/room/use-room-commands"
import {
  cardsOnFoundations,
  DECK_TOTAL,
  describeOutcome,
  explainOutcome,
  FOUNDATION_SUITS,
  formatElapsed,
  foundationLabel,
  foundationTop,
} from "@/lib/game/domain/paciencia/guide"
import type { PacienciaState } from "@/lib/game/domain/paciencia/types"
import type { PodiumEntry } from "@/lib/game/domain/podium"
import type { RoomState } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const UNIT = { one: "movimento", many: "movimentos" } as const

const podiumOf = (game: PacienciaState): readonly PodiumEntry[] =>
  game.outcome === "won"
    ? [
        {
          id: game.playerId,
          name: game.nickname,
          score: game.moveCount,
          place: 1,
          winner: true,
          mine: true,
          avatar: { playerId: game.playerId, nickname: game.nickname },
          note: null,
        },
      ]
    : []

export function PacienciaEndScreen({
  room,
  game,
  inviteUrl,
}: {
  room: RoomState
  game: PacienciaState
  inviteUrl: string | null
}) {
  const commands = useRoomCommands()
  const time = formatElapsed(useElapsed(room.matchStartsAt, room.matchEndedAt))

  return (
    <MatchEnd
      won={game.outcome === "won"}
      title={describeOutcome(game)}
      subtitle={explainOutcome(game, time)}
      podium={podiumOf(game)}
      unit={UNIT}
      highlights={[
        { label: "Movimentos", value: String(game.moveCount) },
        { label: "Tempo", value: time },
        {
          label: "Nas fundações",
          value: `${cardsOnFoundations(game)} de ${DECK_TOTAL}`,
        },
      ]}
      standings={
        <section
          aria-labelledby="titulo-fundacoes"
          className="flex flex-col gap-3"
        >
          <h2
            id="titulo-fundacoes"
            className="font-heading text-lg font-semibold"
          >
            Fundações
          </h2>
          <ul className="mx-auto grid w-full max-w-72 grid-cols-4 gap-2">
            {FOUNDATION_SUITS.map((suit) => {
              const count = game.foundations[suit]
              const top = foundationTop(suit, count)
              return (
                <li key={suit} aria-label={foundationLabel(suit, count)}>
                  {top ? (
                    <PatienceFace card={top} />
                  ) : (
                    <span
                      className={cn(
                        SLOT,
                        "border-2 border-dashed border-border"
                      )}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      }
      controls={
        <RematchControls
          room={room}
          inviteUrl={inviteUrl}
          commands={commands}
        />
      }
    />
  )
}
