"use client"

import { Fragment } from "react"

import { GAME_IDENTITY } from "@/components/game/game-identity"
import { GameSelector } from "@/components/game/game-selector"
import { HeroCardStage } from "@/components/game/home/hero-card-stage"
import type { GameId } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const FIRST_WORD_DELAY_MS = 100
const WORD_STAGGER_MS = 60

function RevealLine({
  words,
  start,
}: {
  words: readonly string[]
  start: number
}) {
  return (
    <span aria-hidden className="block">
      {words.map((word, index) => (
        <Fragment key={word}>
          {index > 0 && " "}
          <span className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
            <span
              className="inline-block duration-900 ease-[cubic-bezier(0.16,1,0.3,1)] fill-mode-both motion-safe:animate-in motion-safe:slide-in-from-bottom-[130%]"
              style={{
                animationDelay: `${FIRST_WORD_DELAY_MS + (start + index) * WORD_STAGGER_MS}ms`,
              }}
            >
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </span>
  )
}

function Headline({ gameId }: { gameId: GameId }) {
  const { short } = GAME_IDENTITY[gameId]

  return (
    <h1 className="font-heading text-[clamp(2.5rem,8vw,5rem)] leading-[1.02] font-semibold tracking-[-0.025em] [font-variation-settings:'SOFT'_50] short:text-4xl">
      <span className="sr-only">Naipe Real: hoje tem {short} na mesa.</span>
      <RevealLine words={["Hoje", "tem"]} start={0} />
      <span aria-hidden className="relative block overflow-hidden pb-[0.08em]">
        <span
          key={gameId}
          className="block animate-in whitespace-nowrap text-gold duration-500 ease-deal fade-in slide-in-from-bottom-6"
        >
          {short}
        </span>
      </span>
      <RevealLine words={["na", "mesa."]} start={2} />
    </h1>
  )
}

export function HomeHero({
  gameId,
  invited,
  onChoose,
  panel,
}: {
  gameId: GameId
  invited: boolean
  onChoose: (gameId: GameId) => void
  panel: React.ReactNode
}) {
  return (
    <section
      aria-label="Entrar em uma sala"
      className={cn(
        "grid grid-cols-1 items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]",
        invited
          ? "[grid-template-areas:'panel'_'copy'_'stage'] lg:[grid-template-areas:'copy_stage'_'panel_stage']"
          : "[grid-template-areas:'copy'_'stage'_'panel'] lg:[grid-template-areas:'copy_stage'_'panel_stage']"
      )}
    >
      <div className="flex flex-col gap-5 [grid-area:copy]">
        <Headline gameId={gameId} />
        <p className="max-w-[34rem] text-lg/relaxed text-felt-muted short:hidden">
          Uma pessoa cria a sala e manda o código no grupo. Cada um joga do
          próprio celular ou do computador, sem criar conta nem instalar nada.
        </p>
      </div>

      <div className="flex flex-col items-center gap-4 [grid-area:stage] lg:sticky lg:top-24">
        <HeroCardStage
          gameId={gameId}
          className="max-h-[18rem] max-w-[18rem] sm:max-h-[26rem] sm:max-w-[26rem] lg:max-h-[min(30rem,62svh)] lg:max-w-[30rem] short:hidden"
        />
        <div className="w-full max-w-sm">
          <GameSelector
            value={gameId}
            onChange={onChoose}
            label="Jogo da nova sala"
            tone="felt"
          />
        </div>
      </div>

      <div className="w-full max-w-md justify-self-center [grid-area:panel] lg:justify-self-start">
        {panel}
      </div>
    </section>
  )
}
