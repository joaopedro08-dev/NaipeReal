"use client"

import { Trophy } from "lucide-react"

import { MatchEnd, RematchControls } from "@/components/game/room/match-end"
import { TeamBoard } from "@/components/game/room/team-board"
import { useRoomCommands } from "@/components/game/room/use-room-commands"
import {
  describeResult,
  explainEnd,
  sideLabel,
  teamNames,
  TEAMS,
} from "@/lib/game/domain/espadas/guide"
import { sideWords } from "@/lib/game/domain/espadas/sides"
import type { EspadasState } from "@/lib/game/domain/espadas/types"
import { espadasHighlights } from "@/lib/game/domain/highlights"
import { placesByScore } from "@/lib/game/domain/podium"
import type { PodiumEntry } from "@/lib/game/domain/podium"
import type { RoomState } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const UNIT = { one: "ponto", many: "pontos" } as const

const podiumOf = (game: EspadasState): readonly PodiumEntry[] =>
  placesByScore(TEAMS, (team) => game.scores[team]).map(({ item, place }) => ({
    id: `time-${item}`,
    name: sideLabel(game, item),
    score: game.scores[item],
    place,
    winner: item === game.winnerTeam,
    mine: item === game.viewerTeam,
    avatar: null,
    note: null,
  }))

export function EspadasEndScreen({
  room,
  game,
  inviteUrl,
}: {
  room: RoomState
  game: EspadasState
  inviteUrl: string | null
}) {
  const commands = useRoomCommands()

  return (
    <MatchEnd
      won={game.winnerTeam !== null && game.winnerTeam === game.viewerTeam}
      title={describeResult(game)}
      subtitle={explainEnd(game)}
      podium={podiumOf(game)}
      unit={UNIT}
      highlights={espadasHighlights(game)}
      standings={
        <section aria-labelledby="titulo-placar-final">
          <h2
            id="titulo-placar-final"
            className="font-heading text-lg font-semibold"
          >
            Placar final
          </h2>
          <ol className="grid grid-cols-2 gap-2 pt-2">
            {TEAMS.map((team) => (
              <li
                key={team}
                data-score={sideLabel(game, team)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border-2 p-3",
                  team === game.winnerTeam ? "border-gold" : "border-border"
                )}
              >
                <span className="text-sm font-semibold">
                  {sideLabel(game, team)}
                </span>
                <span className="text-center text-xs text-muted-foreground">
                  {teamNames(game, team)}
                </span>
                <span className="font-heading text-3xl font-bold tabular-nums">
                  {game.scores[team]}
                </span>
                <span className="text-xs text-muted-foreground">
                  {game.bags[team]} {game.bags[team] === 1 ? "saco" : "sacos"}
                </span>
                {team === game.winnerTeam && (
                  <Trophy
                    aria-label={sideWords(game).winnerLabel}
                    className="size-4 fill-gold/30 text-gold"
                  />
                )}
              </li>
            ))}
          </ol>
        </section>
      }
      controls={
        <RematchControls
          room={room}
          inviteUrl={inviteUrl}
          commands={commands}
          roster={
            room.teams && (
              <TeamBoard
                room={room}
                busy={commands.busy}
                onMove={commands.moveToTeam}
                onDraw={commands.drawTeams}
              />
            )
          }
        />
      }
    />
  )
}
