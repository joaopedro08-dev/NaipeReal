"use client"

import { Crown, WifiOff } from "lucide-react"

import { CardBack } from "@/components/game/cards/card-face"
import { PlayerAvatar } from "@/components/game/room/player-avatar"
import { Badge } from "@/components/ui/badge"
import { bidBadge, seatScore } from "@/lib/game/domain/espadas/guide"
import type {
  EspadasPlayer,
  EspadasState,
} from "@/lib/game/domain/espadas/types"
import { plural } from "@/lib/game/domain/cards"
import { playerAnchor } from "@/lib/game/domain/table-changes"
import { cn } from "@/lib/utils"

const MAX_BACKS = 6

function BidLine({ player }: { player: EspadasPlayer }) {
  const nil = player.bid === 0
  const broken = nil && player.tricks > 0
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
      <span className="text-felt-muted">
        Lance{" "}
        <b
          className={cn(
            "font-heading text-sm tabular-nums",
            nil && !broken && "text-gold",
            broken && "text-rose-300"
          )}
        >
          {bidBadge(player.bid)}
        </b>
      </span>
      <span className="text-felt-muted">
        Vazas{" "}
        <b className="font-heading text-sm text-felt-foreground tabular-nums">
          {player.tricks}
        </b>
      </span>
      {broken && (
        <span className="font-semibold text-rose-300">Zero furou</span>
      )}
    </div>
  )
}

function CompactBidLine({
  player,
  cards,
}: {
  player: EspadasPlayer
  cards: string | null
}) {
  const nil = player.bid === 0
  return (
    <p
      className={cn(
        "text-xs text-felt-muted tabular-nums sm:hidden",
        nil && (player.tricks > 0 ? "font-semibold text-rose-300" : "text-gold")
      )}
    >
      {seatScore(player.bid, player.tricks)}
      {cards && <span className="sr-only">, {cards}</span>}
    </p>
  )
}

function Dealer() {
  return (
    <span
      title="Carteador"
      aria-label="carteador"
      className="absolute -right-2 -bottom-1.5 grid size-3.5 place-items-center rounded-full bg-felt-line font-heading text-[0.6rem] font-bold text-felt-foreground ring-1 ring-felt-deep"
    >
      D
    </span>
  )
}

export function SeatPanel({
  game,
  player,
  mine,
  connected,
  className,
}: {
  game: EspadasState
  player: EspadasPlayer
  mine: boolean
  connected: boolean
  className?: string
}) {
  const current =
    player.id === game.currentPlayerId &&
    game.endReason === null &&
    !game.collecting &&
    !game.betweenHands
  const ally = player.team === game.viewerTeam
  const dealer = player.id === game.dealerId
  const backs = Math.min(player.handSize, MAX_BACKS)
  return (
    <li
      data-player={player.nickname}
      data-anchor={playerAnchor(player.id)}
      className={cn(
        "relative flex min-w-0 flex-col gap-1.5 rounded-xl bg-felt-deep/90 p-2 ring-1 transition-shadow",
        ally ? "ring-sky-400/60" : "ring-rose-400/60",
        current && "suggest-pulse shadow-[0_0_0_2px_var(--gold)]",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <span data-landing className="relative inline-flex shrink-0">
          <PlayerAvatar
            playerId={player.id}
            nickname={player.nickname}
            size="sm"
          />
          {dealer && <Dealer />}
        </span>
        <span className="min-w-0 truncate text-sm font-semibold">
          {mine ? "Você" : player.nickname}
        </span>
        {!connected && (
          <WifiOff aria-label="caiu" className="size-3.5 shrink-0" />
        )}
      </div>
      <CompactBidLine
        player={player}
        cards={mine ? null : plural(player.handSize, "carta", "cartas")}
      />
      <div className="max-sm:hidden">
        <BidLine player={player} />
      </div>
      <div className="flex min-h-6 items-center justify-between gap-1 max-sm:absolute max-sm:-top-2 max-sm:right-1 max-sm:min-h-0">
        {mine ? (
          <span className="block h-6 w-6 max-sm:hidden" />
        ) : (
          <span
            aria-label={plural(player.handSize, "carta", "cartas")}
            className="flex h-6 items-end pl-1.5 max-sm:hidden"
          >
            {Array.from({ length: backs }, (_, index) => (
              <span key={index} data-deal className="-ml-2 block">
                <CardBack className="h-6 w-4 shadow-sm" />
              </span>
            ))}
          </span>
        )}
        {current && (
          <Badge className="h-5 bg-gold text-xs font-bold text-gold-foreground">
            Vez
          </Badge>
        )}
        {!current && game.leaderId === player.id && game.trick.length > 0 && (
          <Crown aria-label="abriu a vaza" className="size-3.5 text-gold" />
        )}
      </div>
    </li>
  )
}
