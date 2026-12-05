"use client"

import { useRef, useState } from "react"
import dynamic from "next/dynamic"
import { DoorOpen, Plus, Shuffle } from "lucide-react"

import { CardBack, CardFace } from "@/components/game/cards/card-face"
import { GameButton } from "@/components/game/game-button"
import type { Card } from "@/lib/game/domain/types"

const ACES: readonly Card[] = ["AC", "AH", "AD", "AS"]

const DeckMotion = dynamic(
  () =>
    import("@/components/game/home/deck-motion").then((mod) => mod.DeckMotion),
  { ssr: false }
)

function Deck({ onReady }: { onReady: (shuffle: () => void) => void }) {
  const [stage, setStage] = useState<HTMLDivElement | null>(null)

  return (
    <div ref={setStage} aria-hidden className="relative h-48 w-full sm:h-56">
      {stage && <DeckMotion stage={stage} onReady={onReady} />}
      {ACES.map((card) => (
        <div
          key={card}
          data-deck-card
          className="absolute top-1/2 left-1/2 -mt-14 -ml-10 h-28 w-20 [transform-style:preserve-3d] sm:-mt-18 sm:-ml-[3.25rem] sm:h-36 sm:w-[6.5rem]"
        >
          <CardFace
            card={card}
            size="hero"
            className="absolute inset-0 size-full shadow-xl [backface-visibility:hidden]"
          />
          <CardBack className="absolute inset-0 size-full [transform:rotateY(180deg)] [backface-visibility:hidden]" />
        </div>
      ))}
    </div>
  )
}

export function ClosingCall({
  onCreate,
  onJoin,
}: {
  onCreate: () => void
  onJoin: () => void
}) {
  const shuffleRef = useRef<() => void>(() => undefined)

  return (
    <section
      aria-labelledby="chamada-titulo"
      className="felt-surface relative grid items-center gap-6 overflow-hidden rounded-[2rem] px-5 py-12 shadow-lift ring-1 ring-gold/40 sm:px-12 lg:grid-cols-2"
    >
      <div className="relative flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
        <h2
          id="chamada-titulo"
          className="font-heading text-[clamp(2.1rem,4.6vw,3.4rem)] leading-[1.02] font-semibold tracking-[-0.02em] [font-variation-settings:'SOFT'_50]"
        >
          Monte a mesa agora
        </h2>
        <p className="max-w-md text-lg/relaxed text-felt-muted">
          Crie a sala, mande o link no grupo e comece quando todo mundo sentar.
          Leva menos de um minuto.
        </p>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <GameButton
            tone="gold"
            onClick={onCreate}
            className="min-h-12 px-6 text-base"
          >
            <Plus aria-hidden />
            Criar uma sala
          </GameButton>
          <GameButton onClick={onJoin} className="min-h-12 px-6 text-base">
            <DoorOpen aria-hidden />
            Tenho um código
          </GameButton>
        </div>
      </div>
      <div className="relative flex flex-col items-center gap-2">
        <Deck onReady={(shuffle) => (shuffleRef.current = shuffle)} />
        <GameButton
          variant="ghost"
          tone="panel"
          onClick={() => shuffleRef.current()}
          className="text-felt-muted hover:bg-felt/60 hover:text-gold motion-reduce:hidden"
        >
          <Shuffle aria-hidden />
          Embaralhar de novo
        </GameButton>
      </div>
    </section>
  )
}
