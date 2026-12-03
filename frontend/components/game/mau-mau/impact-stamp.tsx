"use client"

import { useRef } from "react"

import { useChangeAnimation } from "@/components/game/mau-mau/use-change-animation"
import { FLIGHT_SECONDS } from "@/components/game/table/card-flights"
import { gsap } from "@/lib/animation/gsap"
import { impactOf } from "@/lib/game/domain/mau-mau/guide"
import type { ImpactTone } from "@/lib/game/domain/mau-mau/guide"
import type { Card } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const TONES: Readonly<Record<ImpactTone, { ring: string; chip: string }>> = {
  attack: { ring: "border-rose-400", chip: "bg-rose-500 text-white" },
  skip: { ring: "border-sky-300", chip: "bg-sky-400 text-sky-950" },
  again: { ring: "border-gold", chip: "bg-gold text-gold-foreground" },
  wild: { ring: "border-fuchsia-400", chip: "bg-fuchsia-500 text-white" },
}

export function ImpactStamp({ card }: { card: Card }) {
  const root = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLSpanElement>(null)
  const chip = useRef<HTMLSpanElement>(null)
  const impact = impactOf(card)
  useChangeAnimation(card, root, () => {
    if (!impact || !ring.current || !chip.current) return
    gsap
      .timeline({ delay: FLIGHT_SECONDS })
      .fromTo(
        ring.current,
        { autoAlpha: 0.95, scale: 0.9 },
        { autoAlpha: 0, scale: 2.1, duration: 0.75, ease: "power2.out" }
      )
      .fromTo(
        chip.current,
        { autoAlpha: 0, scale: 0.3, rotate: -22 },
        {
          autoAlpha: 1,
          scale: 1,
          rotate: -8,
          duration: 0.35,
          ease: "back.out(2.8)",
        },
        0
      )
      .to(chip.current, { autoAlpha: 0, y: -14, duration: 0.3 }, "+=0.9")
  })
  if (!impact) return null
  const tone = TONES[impact.tone]
  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <span
        ref={ring}
        className={cn(
          "invisible absolute inset-0 rounded-xl border-4",
          tone.ring
        )}
      />
      <span
        ref={chip}
        className={cn(
          "invisible rounded-md px-2 py-1 font-heading text-sm font-extrabold whitespace-nowrap shadow-lift ring-2 ring-white/70",
          tone.chip
        )}
      >
        {impact.label}
      </span>
    </div>
  )
}
