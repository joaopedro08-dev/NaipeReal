"use client"

import { useRef } from "react"

import { Flip, gsap, useGSAP } from "@/lib/animation/flip-gsap"
import { prefersReducedMotion } from "@/lib/animation/reduced-motion"
import type { Card } from "@/lib/game/domain/types"

const FLIGHT_SECONDS = 0.28

export const useCardMotion = (
  board: React.RefObject<HTMLDivElement | null>,
  turnNumber: number
) => {
  const departure = useRef<ReturnType<typeof Flip.getState> | null>(null)

  const flying = () => board.current?.querySelectorAll("[data-flip-id]")

  const { contextSafe } = useGSAP(
    () => {
      const state = departure.current
      departure.current = null
      const targets = flying()
      if (!state || !targets) return
      Flip.from(state, {
        targets,
        duration: FLIGHT_SECONDS,
        ease: "power2.out",
        zIndex: 30,
        onEnter: (entering) =>
          gsap.fromTo(
            entering,
            { rotationY: -90 },
            { rotationY: 0, duration: FLIGHT_SECONDS, ease: "power2.out" }
          ),
      })
    },
    { dependencies: [turnNumber], scope: board }
  )

  const capture = () => {
    const targets = flying()
    departure.current =
      targets && !prefersReducedMotion() ? Flip.getState(targets) : null
  }

  const shake = contextSafe((card: Card) => {
    if (prefersReducedMotion()) return
    const node = board.current?.querySelector(`[data-flip-id="${card}"]`)
    if (!node) return
    gsap.fromTo(
      node,
      { x: -5 },
      { x: 0, duration: 0.4, ease: "elastic.out(1, 0.25)", clearProps: "x" }
    )
  })

  return { capture, shake }
}
