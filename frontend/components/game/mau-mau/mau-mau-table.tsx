"use client"

import { useRef, useState } from "react"
import { Hand, Layers, WifiOff } from "lucide-react"

import { ImpactStamp } from "@/components/game/mau-mau/impact-stamp"
import { SkipBanner } from "@/components/game/mau-mau/skip-banner"
import { PenaltySeal } from "@/components/game/mau-mau/penalty-seal"
import { SuitChip } from "@/components/game/mau-mau/suit-chip"
import { useChangeAnimation } from "@/components/game/mau-mau/use-change-animation"
import { CardBack, CardFace } from "@/components/game/cards/card-face"
import { PlayerAvatar } from "@/components/game/room/player-avatar"
import { FLIGHT_SECONDS } from "@/components/game/table/card-flights"
import { Badge } from "@/components/ui/badge"
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"
import { cardName, plural, rankOf } from "@/lib/game/domain/cards"
import { DISCARD_ANCHOR } from "@/lib/game/domain/mau-mau/flights"
import { describeSkip, suitWasChosen } from "@/lib/game/domain/mau-mau/guide"
import type { MauMauPlayer, MauMauState } from "@/lib/game/domain/mau-mau/types"
import { DECK_ANCHOR, playerAnchor } from "@/lib/game/domain/table-changes"
import type { Card, RoomState } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const MAX_BACKS = 8

function MauBadge() {
  const badge = useRef<HTMLSpanElement>(null)
  useGSAP(
    () => {
      if (!badge.current || prefersReducedMotion()) return
      gsap.fromTo(
        badge.current,
        { scale: 0.2, rotate: -28, opacity: 0 },
        {
          scale: 1,
          rotate: 0,
          opacity: 1,
          duration: 0.7,
          ease: "elastic.out(1, 0.4)",
        }
      )
    },
    { scope: badge }
  )
  return (
    <span ref={badge} className="inline-flex">
      <Badge className="suggest-pulse h-5 bg-fuchsia-500 text-xs font-bold text-white">
        Mau!
      </Badge>
    </span>
  )
}

function OpponentPanel({
  player,
  current,
  skipped,
  connected,
}: {
  player: MauMauPlayer
  current: boolean
  skipped: boolean
  connected: boolean
}) {
  const left = player.status === "left"
  const backs = Math.min(player.handSize, MAX_BACKS)
  return (
    <li
      data-player={player.nickname}
      data-anchor={playerAnchor(player.id)}
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-xl bg-felt-deep/90 p-2 ring-1 ring-felt-line transition-shadow",
        current && "suggest-pulse shadow-[0_0_0_2px_var(--gold)]",
        left && "opacity-60 grayscale"
      )}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <PlayerAvatar
          playerId={player.id}
          nickname={player.nickname}
          size="sm"
        />
        <span className="min-w-0 truncate text-sm font-semibold">
          {player.nickname}
        </span>
        {current && (
          <Badge className="h-5 bg-gold text-xs font-bold text-gold-foreground">
            Vez
          </Badge>
        )}
        {left && (
          <Badge variant="outline" className="h-5 text-xs text-felt-muted">
            saiu
          </Badge>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 text-sm text-felt-muted">
        <span
          data-landing
          aria-label={plural(player.handSize, "carta", "cartas")}
          className="flex h-7 items-end pl-2"
        >
          {Array.from({ length: backs }, (_, index) => (
            <span key={index} data-deal className="-ml-2.5 block">
              <CardBack className="h-7 w-5 shadow-sm" />
            </span>
          ))}
        </span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Hand aria-hidden className="size-3.5" />
          {player.handSize}
          {!connected && <WifiOff aria-label="caiu" className="size-3.5" />}
        </span>
      </div>
      <div className="flex min-h-5 flex-wrap gap-1">
        {!left && player.handSize === 1 && <MauBadge />}
        {skipped && (
          <Badge
            variant="outline"
            className="h-5 border-rose-300/70 text-xs text-rose-200"
          >
            perdeu a vez
          </Badge>
        )}
      </div>
    </li>
  )
}

function StockPile({
  game,
  canDraw,
  onDraw,
}: {
  game: MauMauState
  canDraw: boolean
  onDraw: () => void
}) {
  const pile = useRef<HTMLButtonElement>(null)
  useChangeAnimation(game.stockSize, pile, () => {
    gsap.fromTo(
      pile.current,
      { y: -7, rotate: -3 },
      { y: 0, rotate: 0, duration: 0.55, ease: "elastic.out(1, 0.4)" }
    )
  })
  const label = `Monte de compra com ${plural(game.stockSize, "carta", "cartas")}`
  const text =
    game.penalty > 0 ? `Comprar ${game.penalty} cartas` : "Comprar uma carta"
  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        ref={pile}
        type="button"
        aria-label={canDraw ? `${text}. ${label}` : label}
        disabled={!canDraw}
        onClick={onDraw}
        className={cn(
          "relative block min-h-11 min-w-11 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-sky-400 disabled:cursor-default",
          canDraw && "transition-transform hover:-translate-y-1 active:scale-95"
        )}
      >
        <span aria-hidden className="absolute top-1 left-1 block">
          <CardBack className="h-[4.5rem] w-14 opacity-70 lg:h-20" />
        </span>
        <span data-anchor={DECK_ANCHOR} className="relative block">
          <CardBack
            className={cn(
              "h-[4.5rem] w-14 lg:h-20",
              canDraw && "suggest-pulse ring-2 ring-gold"
            )}
          />
        </span>
        <span className="absolute -right-2 -bottom-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-felt-deep px-1 font-heading text-xs font-bold text-white tabular-nums ring-1 ring-felt-line">
          {game.stockSize}
        </span>
      </button>
      <span className="text-xs font-medium text-felt-muted">Monte</span>
    </div>
  )
}

function DiscardPile({
  game,
  discardRef,
  dropping,
}: {
  game: MauMauState
  discardRef: React.RefObject<HTMLDivElement | null>
  dropping: boolean
}) {
  const top = useRef<HTMLDivElement>(null)
  const [pile, setPile] = useState<{ top: Card; below: Card | null }>({
    top: game.discardTop,
    below: null,
  })
  if (pile.top !== game.discardTop) {
    setPile({ top: game.discardTop, below: pile.top })
  }
  useChangeAnimation(game.discardTop, top, () => {
    gsap.fromTo(
      top.current,
      { scale: 1.16, rotate: gsap.utils.random(-9, 9) },
      {
        scale: 1,
        rotate: gsap.utils.random(-4, 4),
        delay: FLIGHT_SECONDS,
        duration: 0.5,
        ease: "back.out(2.2)",
      }
    )
  })
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        ref={discardRef}
        data-anchor={DISCARD_ANCHOR}
        aria-label={`Descarte com ${plural(game.discardSize, "carta", "cartas")}, topo ${cardName(game.discardTop)}`}
        role="group"
        className={cn(
          "relative rounded-xl p-1.5 transition-shadow duration-200",
          dropping && "shadow-[0_0_0_3px_var(--gold)]"
        )}
      >
        <span aria-hidden className="absolute top-2 left-2 block">
          <CardBack className="h-[4.5rem] w-14 rotate-3 opacity-60 lg:h-20" />
        </span>
        {pile.below && (
          <span
            aria-hidden
            className="absolute top-1.5 left-1.5 block -rotate-6"
          >
            <CardFace card={pile.below} size="pile" />
          </span>
        )}
        <div ref={top} className="relative">
          <div key={game.discardTop} data-card-ids={game.discardTop}>
            <CardFace card={game.discardTop} size="pile" />
          </div>
          <ImpactStamp card={game.discardTop} />
        </div>
        <PenaltySeal penalty={game.penalty} />
      </div>
      <span className="text-xs font-medium text-felt-muted">Descarte</span>
    </div>
  )
}

export function MauMauTable({
  room,
  game,
  discardRef,
  dropping,
  canDraw,
  onDraw,
}: {
  room: RoomState
  game: MauMauState
  discardRef: React.RefObject<HTMLDivElement | null>
  dropping: boolean
  canDraw: boolean
  onDraw: () => void
}) {
  const felt = useRef<HTMLElement>(null)
  useChangeAnimation(game.discardTop, felt, () => {
    if (rankOf(game.discardTop) !== "7") return
    gsap.fromTo(
      felt.current,
      { x: -7 },
      {
        x: 0,
        delay: FLIGHT_SECONDS,
        duration: 0.7,
        ease: "elastic.out(1.2, 0.25)",
        clearProps: "x",
      }
    )
  })
  const opponents = game.players.filter((player) => player.id !== room.viewerId)
  return (
    <div className="flex flex-col gap-3">
      <section aria-label="Adversários">
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-2">
          {opponents.map((player) => (
            <OpponentPanel
              key={player.id}
              player={player}
              current={player.id === game.currentPlayerId}
              skipped={player.id === game.skippedId}
              connected={
                room.players.find((seated) => seated.id === player.id)
                  ?.connected ?? false
              }
            />
          ))}
        </ul>
      </section>

      <section
        ref={felt}
        aria-label="Mesa"
        className="felt-table relative flex shrink-0 flex-col items-center gap-3 overflow-hidden rounded-[1.75rem] px-3 pt-8 pb-4 shadow-[inset_0_0_2.5rem_rgb(0_0_0/0.35)] ring-4 ring-(--poker-rail)"
      >
        <SkipBanner
          message={describeSkip(game, room.viewerId)}
          turn={game.turnNumber}
        />
        <div className="flex items-end justify-center gap-8 sm:gap-12">
          <StockPile game={game} canDraw={canDraw} onDraw={onDraw} />
          <DiscardPile
            game={game}
            discardRef={discardRef}
            dropping={dropping}
          />
        </div>
        <SuitChip suit={game.suit} chosen={suitWasChosen(game)} />
        <p className="flex items-center gap-1.5 text-xs text-felt-muted">
          <Layers aria-hidden className="size-3.5" />
          {plural(game.discardSize, "carta", "cartas")} no descarte
        </p>
      </section>
    </div>
  )
}
