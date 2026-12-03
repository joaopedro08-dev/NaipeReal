"use client"

import { m } from "framer-motion"
import { Trophy } from "lucide-react"

import { MatchEnd, RematchControls } from "@/components/game/room/match-end"
import { PlayerAvatar } from "@/components/game/room/player-avatar"
import { SeatList } from "@/components/game/room/seat-list"
import { useRoomCommands } from "@/components/game/room/use-room-commands"
import { mauMauHighlights } from "@/lib/game/domain/highlights"
import {
  describeHand,
  describeResult,
  explainEnd,
  standingsOf,
} from "@/lib/game/domain/mau-mau/guide"
import type { MauMauState } from "@/lib/game/domain/mau-mau/types"
import type { PodiumEntry } from "@/lib/game/domain/podium"
import type { RoomState } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const UNIT = { one: "carta na mão", many: "cartas na mão" } as const

const podiumOf = (
  game: MauMauState,
  viewerId: string
): readonly PodiumEntry[] =>
  standingsOf(game).map((player, position) => ({
    id: player.id,
    name: player.nickname,
    score: player.handSize,
    place: position + 1,
    winner: player.id === game.winnerId,
    mine: player.id === viewerId,
    avatar: { playerId: player.id, nickname: player.nickname },
    note: player.status === "left" ? "saiu" : null,
  }))

export function MauMauEndScreen({
  room,
  game,
  inviteUrl,
}: {
  room: RoomState
  game: MauMauState
  inviteUrl: string | null
}) {
  const commands = useRoomCommands()
  const standings = standingsOf(game)

  return (
    <MatchEnd
      won={game.winnerId === room.viewerId}
      title={describeResult(game, room.viewerId)}
      subtitle={explainEnd(game)}
      podium={podiumOf(game, room.viewerId)}
      unit={UNIT}
      highlights={mauMauHighlights(game)}
      standings={
        <section aria-labelledby="titulo-classificacao">
          <h2
            id="titulo-classificacao"
            className="font-heading text-lg font-semibold"
          >
            Cartas que sobraram
          </h2>
          <ol>
            {standings.map((player, position) => {
              const winner = player.id === game.winnerId
              return (
                <m.li
                  key={player.id}
                  data-score={player.nickname}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + position * 0.12 }}
                  className="flex min-w-0 items-center gap-2 border-b py-2.5 last:border-b-0"
                >
                  <span
                    className={cn(
                      "w-6 shrink-0 text-center font-heading text-base font-bold tabular-nums",
                      winner ? "text-gold" : "text-muted-foreground"
                    )}
                  >
                    {position + 1}º
                  </span>
                  <PlayerAvatar
                    playerId={player.id}
                    nickname={player.nickname}
                  />
                  <span className="min-w-0 truncate text-base font-semibold">
                    {player.nickname}
                    {player.id === room.viewerId && " (você)"}
                  </span>
                  {winner && (
                    <Trophy
                      aria-label="Vencedor"
                      className="size-4 shrink-0 fill-gold/30 text-gold"
                    />
                  )}
                  <span className="ml-auto shrink-0 text-sm text-muted-foreground tabular-nums">
                    {describeHand(player)}
                  </span>
                </m.li>
              )
            })}
          </ol>
        </section>
      }
      controls={
        <RematchControls
          room={room}
          inviteUrl={inviteUrl}
          commands={commands}
          roster={<SeatList room={room} onKick={commands.kickPlayer} />}
        />
      }
    />
  )
}
