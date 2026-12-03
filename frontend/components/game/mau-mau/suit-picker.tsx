"use client"

import { useRef } from "react"
import { Undo2 } from "lucide-react"

import { CardFace, SuitIcon } from "@/components/game/cards/card-face"
import { GameButton } from "@/components/game/game-button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"
import { SUIT_CHOICES, suitTitle } from "@/lib/game/domain/mau-mau/guide"
import type { Card, Suit } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

function SuitOptions({
  suggested,
  disabled,
  onPick,
}: {
  suggested: Suit | null
  disabled: boolean
  onPick: (suit: Suit) => void
}) {
  const group = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.from("[data-suit-option]", {
        y: 34,
        scale: 0.6,
        opacity: 0,
        rotate: (index: number) => (index - 1.5) * 14,
        stagger: 0.07,
        duration: 0.5,
        delay: 0.08,
        ease: "back.out(2)",
      })
    },
    { scope: group }
  )
  return (
    <div
      ref={group}
      role="group"
      aria-label="Naipes disponíveis"
      className="grid grid-cols-2 gap-3 sm:grid-cols-4 short:grid-cols-4"
    >
      {SUIT_CHOICES.map((suit) => (
        <button
          key={suit}
          type="button"
          data-suit-option={suit}
          disabled={disabled}
          aria-label={`Escolher ${suitTitle(suit)}${suggested === suit ? " (sugerido)" : ""}`}
          onClick={() => onPick(suit)}
          className={cn(
            "relative flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl bg-playing-card py-3 text-sm font-semibold text-gold-foreground shadow-card transition-transform outline-none hover:-translate-y-1 focus-visible:ring-[3px] focus-visible:ring-sky-400 active:scale-95 disabled:opacity-60 short:min-h-16 short:py-2",
            suggested === suit ? "ring-[3px] ring-gold" : "ring-1 ring-black/20"
          )}
        >
          <SuitIcon suit={suit} className="size-10 short:size-7" />
          <span className="capitalize">{suitTitle(suit)}</span>
          {suggested === suit && (
            <span className="absolute -top-2.5 rounded-full bg-gold px-2 py-0.5 text-[0.65rem] leading-none font-bold text-gold-foreground shadow">
              sugerido
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

export function SuitPicker({
  card,
  suggested,
  disabled,
  onPick,
  onCancel,
}: {
  card: Card
  suggested: Suit | null
  disabled: boolean
  onPick: (suit: Suit) => void
  onCancel: () => void
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] gap-5 overflow-y-auto rounded-3xl border-0 bg-felt-deep p-5 text-felt-foreground shadow-lift ring-2 ring-gold/50 sm:max-w-md short:gap-3 short:p-3"
      >
        <DialogHeader className="items-center gap-3 text-center short:flex-row short:text-left">
          <CardFace
            card={card}
            size="pile"
            className="rotate-[-6deg] shadow-lift"
          />
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-xl text-balance">
              Qual será o novo naipe?
            </DialogTitle>
            <DialogDescription className="text-sm text-balance text-felt-muted">
              O Valete vale por qualquer naipe. A próxima carta precisa seguir o
              que você escolher.
            </DialogDescription>
          </div>
        </DialogHeader>
        <SuitOptions
          suggested={suggested}
          disabled={disabled}
          onPick={onPick}
        />
        <GameButton onClick={onCancel} className="self-center">
          <Undo2 aria-hidden />
          Escolher outra carta
        </GameButton>
      </DialogContent>
    </Dialog>
  )
}
