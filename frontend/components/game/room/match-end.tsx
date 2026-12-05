"use client"

import { RotateCcw } from "lucide-react"

import { GameButton } from "@/components/game/game-button"
import { GameSelector } from "@/components/game/game-selector"
import { RefusalMessage } from "@/components/game/refusal-message"
import { HintsSetting } from "@/components/game/room/hints-setting"
import { InviteLink } from "@/components/game/room/invite-link"
import { LeaveRoomButton } from "@/components/game/room/leave-button"
import { MatchHighlights } from "@/components/game/room/match-highlights"
import { PlayerAvatar } from "@/components/game/room/player-avatar"
import { ResultPodium } from "@/components/game/room/result-podium"
import { ShareResultButton } from "@/components/game/room/share-result-button"
import { useRoomCommands } from "@/components/game/room/use-room-commands"
import { useVictoryShow } from "@/components/game/room/use-victory-show"
import { Card, CardContent } from "@/components/ui/card"
import { describeStartProblem, gameInfo } from "@/lib/game/domain/catalog"
import type { Highlight } from "@/lib/game/domain/highlights"
import { needsMorePlayers } from "@/lib/game/domain/lobby"
import type { PodiumEntry, ScoreUnit } from "@/lib/game/domain/podium"
import { buildShareText } from "@/lib/game/domain/share-result"
import type { RoomState } from "@/lib/game/domain/types"
import { useGame } from "@/hooks/use-game"
import { cn } from "@/lib/utils"

type RoomCommands = ReturnType<typeof useRoomCommands>

function RoomWins({ room }: { room: RoomState }) {
  const ranked = room.players
    .map((player) => ({ ...player, wins: room.matchWins?.[player.id] ?? 0 }))
    .filter((player) => player.wins > 0)
    .sort((first, second) => second.wins - first.wins)
  if (ranked.length === 0) return null
  return (
    <section aria-labelledby="placar-sala" className="flex flex-col gap-2">
      <h2 id="placar-sala" className="font-heading text-lg font-semibold">
        Vitórias nesta sala
      </h2>
      <ol className="flex flex-wrap gap-2">
        {ranked.map((player) => (
          <li
            key={player.id}
            className={cn(
              "flex min-w-0 items-center gap-2 rounded-full bg-muted py-1 pr-3 pl-1 text-sm",
              player.id === room.viewerId && "ring-2 ring-gold"
            )}
          >
            <PlayerAvatar
              playerId={player.id}
              nickname={player.nickname}
              size="sm"
            />
            <span className="max-w-[9rem] truncate font-medium">
              {player.id === room.viewerId ? "Você" : player.nickname}
            </span>
            <span className="font-heading font-bold tabular-nums">
              {player.wins}
            </span>
            <span className="sr-only">
              {player.wins === 1 ? "vitória" : "vitórias"}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function MatchEnd({
  won,
  title,
  subtitle,
  podium,
  unit,
  highlights,
  standings,
  controls,
}: {
  won: boolean
  title: string
  subtitle: string | null
  podium: readonly PodiumEntry[]
  unit: ScoreUnit
  highlights: readonly Highlight[]
  standings: React.ReactNode
  controls: React.ReactNode
}) {
  const { stage, title: titleRef } = useVictoryShow(won)
  const { room } = useGame()

  return (
    <div ref={stage} className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(55%_60%_at_50%_0%,color-mix(in_oklch,var(--gold)_24%,transparent),transparent_72%)]"
      />
      <main className="relative mx-auto flex min-h-svh w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:gap-10 sm:py-12">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1
            ref={titleRef}
            className={cn(
              "max-w-3xl font-heading text-[clamp(2.25rem,8vw,4.25rem)] leading-[1.02] font-semibold text-balance [font-variation-settings:'SOFT'_50]",
              won
                ? "text-gold drop-shadow-[0_2px_24px_color-mix(in_oklch,var(--gold)_45%,transparent)]"
                : "text-felt-foreground"
            )}
          >
            {title}
          </h1>
          {subtitle && (
            <p data-reveal className="max-w-md text-balance text-felt-muted">
              {subtitle}
            </p>
          )}
        </header>

        <ResultPodium entries={podium} unit={unit} />

        <div data-reveal>
          <MatchHighlights highlights={highlights} />
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
          <Card data-reveal className="shadow-lift">
            <CardContent className="flex flex-col gap-4">
              {standings}
            </CardContent>
          </Card>
          <Card data-reveal className="shadow-lift lg:sticky lg:top-6">
            <CardContent className="flex flex-col gap-5">
              {room && (
                <ShareResultButton
                  text={buildShareText(
                    gameInfo(room.gameId).name,
                    podium,
                    unit,
                    subtitle
                  )}
                />
              )}
              {room && <RoomWins room={room} />}
              {controls}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

export function RematchControls({
  room,
  inviteUrl,
  commands,
  roster,
}: {
  room: RoomState
  inviteUrl: string | null
  commands: RoomCommands
  roster?: React.ReactNode
}) {
  const { refusal, busy, startMatch } = commands
  const viewerIsHost = room.hostId === room.viewerId
  const host = room.players.find((player) => player.id === room.hostId)
  const problem = describeStartProblem(room)

  return (
    <>
      {viewerIsHost ? (
        <div className="flex flex-col gap-2">
          <GameButton
            tone="gold"
            disabled={!room.canStart || busy}
            onClick={startMatch}
            className="min-h-12 w-full text-base"
          >
            <RotateCcw aria-hidden />
            Jogar de novo
          </GameButton>
          {problem && (
            <p className="text-center text-sm text-muted-foreground">
              {problem}
            </p>
          )}
        </div>
      ) : (
        <p
          role="status"
          className="rounded-xl bg-muted px-3 py-3 text-center text-sm text-muted-foreground"
        >
          Aguardando {host?.nickname ?? "o anfitrião"} começar outra partida.
        </p>
      )}

      {refusal && <RefusalMessage>{refusal}</RefusalMessage>}

      {viewerIsHost && (
        <section aria-labelledby="proximo-jogo" className="flex flex-col gap-2">
          <h2 id="proximo-jogo" className="font-heading text-lg font-semibold">
            Próxima partida
          </h2>
          <GameSelector
            value={room.gameId}
            onChange={commands.chooseGame}
            disabled={busy}
            playerCount={room.players.length}
            recentGames={room.recentGames}
            label="Jogo da próxima partida"
          />
        </section>
      )}

      <HintsSetting
        allowed={room.hintsAllowed}
        editable={viewerIsHost}
        busy={busy}
        onChange={commands.allowHints}
      />

      {roster}

      {needsMorePlayers(room) && inviteUrl && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Chame alguém para jogar de novo</p>
          <InviteLink url={inviteUrl} />
        </div>
      )}

      <LeaveRoomButton className="w-full" />
    </>
  )
}
