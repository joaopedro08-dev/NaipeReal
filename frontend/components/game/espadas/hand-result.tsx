"use client"

import { useRef } from "react"
import { m } from "framer-motion"

import { gsap, prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"
import {
  describeBags,
  handWinner,
  labelOf,
  resultLines,
  sideLabel,
  signed,
  TEAMS,
} from "@/lib/game/domain/espadas/guide"
import type {
  EspadasState,
  HandSummary,
  TeamHandResult,
} from "@/lib/game/domain/espadas/types"
import type { PlayerId } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

function CountUp({ from, to }: { from: number; to: number }) {
  const node = useRef<HTMLSpanElement>(null)
  useGSAP(
    () => {
      const target = node.current
      if (!target) return
      if (prefersReducedMotion()) {
        target.textContent = String(to)
        return
      }
      const counter = { value: from }
      gsap.to(counter, {
        value: to,
        delay: 0.7,
        duration: 1,
        ease: "power2.out",
        onUpdate: () => {
          target.textContent = String(Math.round(counter.value))
        },
      })
    },
    { dependencies: [from, to] }
  )
  return (
    <span ref={node} className="tabular-nums">
      {from}
    </span>
  )
}

function TeamColumn({
  game,
  result,
  best,
}: {
  game: EspadasState
  result: TeamHandResult
  best: boolean
}) {
  const mine = result.team === game.viewerTeam
  const lines = resultLines(result)
  const bags = describeBags(result)
  return (
    <section
      aria-label={`Resultado de ${sideLabel(game, result.team)}`}
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-xl bg-felt-deep/80 p-3 ring-2",
        mine ? "ring-sky-400/70" : "ring-rose-400/70",
        best && "shadow-[0_0_0_2px_var(--gold)]"
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="min-w-0 truncate font-heading text-base font-semibold">
          {sideLabel(game, result.team)}
        </h3>
        <m.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 14,
            delay: 0.3,
          }}
          className={cn(
            "font-heading text-2xl leading-none font-bold tabular-nums",
            result.delta < 0 ? "text-rose-300" : "text-gold"
          )}
        >
          {signed(result.delta)}
        </m.span>
      </div>
      <ul className="flex flex-col gap-1 text-sm">
        {lines.length === 0 && (
          <li className="text-felt-muted">Sem pontos nesta mão</li>
        )}
        {lines.map((line) => (
          <li key={line.label} className="flex justify-between gap-2">
            <span className="min-w-0 text-felt-muted">{line.label}</span>
            <span
              className={cn(
                "shrink-0 font-semibold tabular-nums",
                line.points < 0 && "text-rose-300"
              )}
            >
              {signed(line.points)}
            </span>
          </li>
        ))}
        {bags && <li className="text-xs text-felt-muted">{bags}</li>}
      </ul>
      <p className="hairline mt-auto flex items-baseline justify-between border-t pt-2 text-sm">
        <span className="text-felt-muted">Placar</span>
        <span className="font-heading text-xl font-bold">
          <CountUp from={result.score - result.delta} to={result.score} />
        </span>
      </p>
    </section>
  )
}

function PlayerLines({
  game,
  summary,
  viewerId,
}: {
  game: EspadasState
  summary: HandSummary
  viewerId: PlayerId
}) {
  return (
    <ul
      aria-label="Lance e vazas de cada jogador"
      className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm"
    >
      {summary.players.map((entry) => {
        const nil = entry.bid === 0
        const failed = nil ? entry.tricks > 0 : false
        return (
          <li key={entry.playerId} className="flex justify-between gap-2">
            <span className="min-w-0 truncate">
              {labelOf(game, entry.playerId, viewerId)}
            </span>
            <span
              className={cn(
                "shrink-0 text-felt-muted tabular-nums",
                failed && "text-rose-300"
              )}
            >
              {nil ? "Zero" : entry.bid} → {entry.tricks}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export function HandResult({
  game,
  summary,
  viewerId,
}: {
  game: EspadasState
  summary: HandSummary
  viewerId: PlayerId
}) {
  const best = handWinner(summary)
  return (
    <m.section
      aria-label={`Resultado da mão ${summary.number}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="absolute inset-0 z-20 flex flex-col gap-3 overflow-y-auto rounded-[1.5rem] bg-felt-abyss/95 p-3 backdrop-blur-sm sm:p-4"
    >
      <h2 className="font-heading text-lg font-semibold">
        Resultado da mão {summary.number}
      </h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {TEAMS.map((team) => {
          const result = summary.teams[team]
          return (
            <TeamColumn
              key={team}
              game={game}
              result={result}
              best={best === team}
            />
          )
        })}
      </div>
      <PlayerLines game={game} summary={summary} viewerId={viewerId} />
      <p className="text-xs text-felt-muted">
        {game.endReason === null
          ? "A próxima mão começa sozinha."
          : "A partida chegou ao fim."}
      </p>
    </m.section>
  )
}
