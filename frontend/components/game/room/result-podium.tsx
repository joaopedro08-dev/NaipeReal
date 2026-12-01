"use client"

import { Crown } from "lucide-react"

import { CardBack, SuitIcon } from "@/components/game/cards/card-face"
import { PlayerAvatar } from "@/components/game/room/player-avatar"
import { formatScore, podiumStage, unitFor } from "@/lib/game/domain/podium"
import type { PodiumEntry, ScoreUnit } from "@/lib/game/domain/podium"
import type { Suit } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const PLACE_SUITS: Readonly<Record<number, Suit>> = { 1: "S", 2: "H", 3: "D" }

const TIERS = {
  gold: {
    card: "w-[7.5rem] sm:w-40 lg:w-44",
    step: "h-16 sm:h-20",
    score: "text-2xl sm:text-4xl",
  },
  silver: {
    card: "w-[6.25rem] sm:w-32 lg:w-36",
    step: "h-10 sm:h-12",
    score: "text-xl sm:text-3xl",
  },
  bronze: {
    card: "w-[6.25rem] sm:w-28 lg:w-32",
    step: "h-6 sm:h-8",
    score: "text-xl sm:text-3xl",
  },
} as const

const tierOf = (place: number) => {
  if (place === 1) return TIERS.gold
  return place === 2 ? TIERS.silver : TIERS.bronze
}

function CardCorner({ place, flipped }: { place: number; flipped?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute flex flex-col items-center leading-none",
        flipped ? "right-2 bottom-1.5 rotate-180" : "top-1.5 left-2"
      )}
    >
      <span className="font-heading text-base font-bold sm:text-lg">
        {place}
      </span>
      <SuitIcon
        suit={PLACE_SUITS[place] ?? "C"}
        className="size-3 sm:size-3.5"
      />
    </span>
  )
}

function Portrait({ entry, place }: { entry: PodiumEntry; place: number }) {
  if (entry.avatar) {
    return (
      <PlayerAvatar
        playerId={entry.avatar.playerId}
        nickname={entry.avatar.nickname}
        size={place === 1 ? "lg" : "default"}
      />
    )
  }
  return (
    <span className="grid size-10 place-items-center rounded-full bg-felt-deep ring-1 ring-gold/50">
      <SuitIcon suit={PLACE_SUITS[place] ?? "C"} className="size-5 text-gold" />
    </span>
  )
}

function PodiumSpot({ entry, unit }: { entry: PodiumEntry; unit: ScoreUnit }) {
  const tier = tierOf(entry.place)
  const unitLabel = unitFor(entry.score, unit)
  return (
    <li
      className="flex min-w-0 flex-col items-center"
      aria-label={`${entry.place}º lugar: ${entry.name}${entry.mine ? " (você)" : ""}, ${formatScore(entry.score)} ${unitLabel}${entry.winner ? ", venceu" : ""}${entry.note ? `, ${entry.note}` : ""}`}
    >
      <span className="mb-1 flex h-7 items-end">
        {entry.winner && (
          <Crown
            data-crown
            aria-hidden
            className="size-7 fill-gold/40 text-gold drop-shadow-[0_0_10px_var(--gold)]"
          />
        )}
      </span>
      <div className="relative z-10 [perspective:900px]">
        <div
          data-podium-card
          data-place={entry.place}
          className="relative [transform-style:preserve-3d]"
        >
          <article
            aria-hidden
            className={cn(
              "playing-card relative flex aspect-[5/7] flex-col items-center justify-center gap-1 rounded-xl px-3 pb-4 text-suit-black [backface-visibility:hidden] sm:pb-5",
              tier.card,
              entry.winner &&
                "shadow-[0_0_0_2px_var(--gold),0_18px_48px_-10px_var(--gold)]",
              entry.mine && !entry.winner && "ring-[3px] ring-sky-400"
            )}
          >
            <CardCorner place={entry.place} />
            <CardCorner place={entry.place} flipped />
            <Portrait entry={entry} place={entry.place} />
            <span className="w-full truncate text-center font-heading text-sm leading-tight font-semibold sm:text-base">
              {entry.name}
            </span>
            <span
              data-count={entry.score}
              className={cn(
                "font-heading leading-none font-bold tabular-nums",
                tier.score
              )}
            >
              {formatScore(entry.score)}
            </span>
            <span className="text-xs text-suit-black/65">
              {entry.note ?? unitLabel}
            </span>
            {entry.mine && (
              <span className="absolute -bottom-2.5 rounded-full bg-sky-400 px-2 py-0.5 text-[0.7rem] font-bold text-sky-950 shadow">
                você
              </span>
            )}
          </article>
          <CardBack className="absolute inset-0 size-full [transform:rotateY(180deg)] rounded-xl [backface-visibility:hidden]" />
        </div>
      </div>
      <span
        data-step
        aria-hidden
        className={cn(
          "-mt-2 w-[calc(100%+0.5rem)] border-t-2 border-gold/80 bg-linear-to-b from-[color-mix(in_oklch,var(--gold)_30%,var(--felt-deep))] to-felt-deep shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_12px_24px_-12px_rgb(0_0_0/0.7)] sm:w-[calc(100%+1.25rem)]",
          tier.step
        )}
      />
    </li>
  )
}

export function ResultPodium({
  entries,
  unit,
}: {
  entries: readonly PodiumEntry[]
  unit: ScoreUnit
}) {
  const stage = podiumStage(entries)
  if (stage.length === 0) return null
  return (
    <ol
      aria-label="Pódio"
      className="mx-auto flex w-full max-w-xl items-end justify-center gap-2 px-1 sm:gap-5 [&>li:first-child>[data-step]]:rounded-tl-lg [&>li:last-child>[data-step]]:rounded-tr-lg"
    >
      {stage.map((entry) => (
        <PodiumSpot key={entry.id} entry={entry} unit={unit} />
      ))}
    </ol>
  )
}
