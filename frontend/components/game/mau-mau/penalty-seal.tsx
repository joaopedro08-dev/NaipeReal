"use client"

import { useRef } from "react"

import { gsap, prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"
import { describePenalty } from "@/lib/game/domain/mau-mau/guide"

export function PenaltySeal({ penalty }: { penalty: number }) {
  const seal = useRef<HTMLSpanElement>(null)
  const label = describePenalty(penalty)
  useGSAP(
    () => {
      const node = seal.current
      if (!node || prefersReducedMotion()) return
      gsap
        .timeline()
        .fromTo(
          node,
          { scale: 0.3, rotate: -30, opacity: 0 },
          {
            scale: 1.25,
            rotate: 8,
            opacity: 1,
            duration: 0.28,
            ease: "power3.out",
          }
        )
        .to(node, {
          scale: 1,
          rotate: -4,
          duration: 0.5,
          ease: "elastic.out(1, 0.45)",
        })
    },
    { dependencies: [penalty], scope: seal }
  )
  if (!label) return null
  return (
    <span
      ref={seal}
      role="status"
      aria-label={`Penalidade pendente: ${penalty} cartas`}
      className="absolute -top-3 -right-4 z-10 flex size-12 items-center justify-center rounded-full bg-gold font-heading text-lg font-extrabold text-gold-foreground tabular-nums shadow-lift ring-2 ring-gold-deep"
    >
      <span
        aria-hidden
        className="absolute inset-1 rounded-full border border-gold-foreground/35"
      />
      {label}
    </span>
  )
}
