"use client"

import { m } from "framer-motion"

import {
  BAG_LIMIT,
  sideLabel,
  teamTricks,
  TARGET_SCORE,
  TEAMS,
} from "@/lib/game/domain/espadas/guide"
import type { EspadasState, TeamIndex } from "@/lib/game/domain/espadas/types"
import { plural } from "@/lib/game/domain/cards"
import { cn } from "@/lib/utils"

const TONES = {
  mine: { ring: "ring-sky-400", bar: "bg-sky-400" },
  theirs: { ring: "ring-rose-400", bar: "bg-rose-400" },
} as const

const progressOf = (score: number): number =>
  Math.min(1, Math.max(0, score / TARGET_SCORE))

function BagMeter({ bags }: { bags: number }) {
  const danger = bags >= BAG_LIMIT - 2
  return (
    <span
      role="img"
      aria-label={`${plural(bags, "saco", "sacos")} de ${BAG_LIMIT}`}
      className="flex items-center gap-[3px]"
    >
      {Array.from({ length: BAG_LIMIT }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={cn(
            "h-2.5 w-1.5 rounded-[2px] transition-colors duration-300",
            index < bags
              ? danger
                ? "bg-rose-400"
                : "bg-gold"
              : "bg-felt-line/60"
          )}
        />
      ))}
    </span>
  )
}

function TeamTile({ game, team }: { game: EspadasState; team: TeamIndex }) {
  const mine = team === game.viewerTeam
  const tone = mine ? TONES.mine : TONES.theirs
  const score = game.scores[team]
  const tricks = teamTricks(game, team)
  const contract = game.contracts[team]
  const open = game.phase === "playing" && contract > 0
  return (
    <div
      data-team={team}
      className={cn(
        "relative flex min-w-0 flex-1 flex-col gap-1.5 overflow-hidden rounded-lg bg-felt px-3 py-2 ring-2 short:gap-0.5 short:py-1",
        tone.ring,
        mine && "bg-felt-glow"
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="min-w-0 truncate text-sm font-semibold">
          {sideLabel(game, team)}
        </span>
        <m.span
          key={score}
          aria-label={`${score} pontos`}
          initial={{ scale: 1.7, y: -6, color: "var(--gold)" }}
          animate={{ scale: 1, y: 0, color: "var(--felt-foreground)" }}
          transition={{ type: "spring", stiffness: 420, damping: 14 }}
          className="font-heading text-2xl leading-none font-bold tabular-nums short:text-lg"
        >
          {score}
        </m.span>
      </div>
      <div className="flex items-center justify-between gap-2 text-xs text-felt-muted">
        <BagMeter bags={game.bags[team]} />
        <span className="truncate tabular-nums">
          {open
            ? `${tricks} de ${contract}`
            : game.phase === "bidding"
              ? `pediu ${contract}`
              : "sem contrato"}
        </span>
      </div>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[3px] bg-felt-line/50"
      >
        <m.span
          className={cn("block h-full origin-left", tone.bar)}
          initial={false}
          animate={{ scaleX: progressOf(score) }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </span>
    </div>
  )
}

export function EspadasScoreboard({ game }: { game: EspadasState }) {
  return (
    <section
      aria-label="Placar"
      className="flex items-stretch gap-2 border-b border-felt-line bg-felt-deep px-3 py-2 short:py-1"
    >
      {TEAMS.map((team) => (
        <TeamTile key={team} game={game} team={team} />
      ))}
      <p className="sr-only">
        Meta de {TARGET_SCORE} pontos. Mão {game.handNumber}.
      </p>
    </section>
  )
}
