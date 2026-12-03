"use client"

import { useRef } from "react"

import { SuitIcon } from "@/components/game/cards/card-face"
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"
import { suitTitle } from "@/lib/game/domain/mau-mau/guide"
import type { Suit } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

export function SuitChip({
  suit,
  chosen,
  className,
}: {
  suit: Suit
  chosen: boolean
  className?: string
}) {
  const chip = useRef<HTMLSpanElement>(null)
  useGSAP(
    () => {
      const node = chip.current
      if (!node || prefersReducedMotion()) return
      gsap.fromTo(
        node,
        { rotateY: -90, scale: 0.8, opacity: 0.2 },
        {
          rotateY: 0,
          scale: 1,
          opacity: 1,
          duration: 0.55,
          ease: "back.out(1.8)",
        }
      )
    },
    { dependencies: [suit], scope: chip }
  )
  return (
    <span
      ref={chip}
      data-suit-chip={suit}
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-playing-card py-1 pr-3.5 pl-2 text-sm font-semibold text-gold-foreground shadow-lift ring-2 [perspective:600px]",
        chosen ? "ring-gold" : "ring-black/15",
        className
      )}
    >
      <SuitIcon suit={suit} className="size-6" />
      <span>
        <span className="sr-only">Naipe vigente: </span>
        <span className="capitalize">{suitTitle(suit)}</span>
        {chosen && (
          <span className="ml-1.5 text-xs font-bold text-gold-deep">
            escolhido
          </span>
        )}
      </span>
    </span>
  )
}
