"use client"

import {
  gsap,
  prefersReducedMotion,
  useGSAP,
} from "@/lib/animation/landing-gsap"

const fanX = (index: number) => (index - 1.5) * 48
const fanY = (index: number) => Math.abs(index - 1.5) * 9
const fanRotation = (index: number) => (index - 1.5) * 11
const stackY = (index: number) => -index * 2

export function DeckMotion({
  stage,
  onReady,
}: {
  stage: HTMLElement
  onReady: (shuffle: () => void) => void
}) {
  useGSAP(
    (_, contextSafe) => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-deck-card]")
      const reduced = prefersReducedMotion()
      gsap.set(cards, { transformPerspective: 800 })

      if (reduced || !contextSafe) {
        gsap.set(cards, {
          x: fanX,
          y: fanY,
          rotation: fanRotation,
          rotationY: 0,
        })
        onReady(() => undefined)
        return
      }

      gsap.set(cards, { x: 0, y: stackY, rotation: 0, rotationY: 180 })

      const shuffle = contextSafe(() => {
        gsap
          .timeline()
          .to(cards, {
            x: 0,
            y: stackY,
            rotation: 0,
            rotationY: 180,
            duration: 0.3,
            ease: "power2.inOut",
          })
          .to(cards, {
            x: (index: number) => (index % 2 ? 74 : -74),
            rotation: (index: number) => (index % 2 ? 12 : -12),
            duration: 0.32,
            ease: "power2.out",
            stagger: 0.04,
          })
          .to(cards, {
            x: 0,
            y: stackY,
            rotation: 0,
            duration: 0.28,
            ease: "power2.in",
            stagger: 0.06,
          })
          .to(cards, {
            x: fanX,
            y: fanY,
            rotation: fanRotation,
            duration: 0.6,
            ease: "back.out(1.7)",
            stagger: 0.07,
          })
          .to(
            cards,
            { rotationY: 0, duration: 0.45, ease: "power2.out", stagger: 0.08 },
            "-=0.35"
          )
      })
      onReady(shuffle)

      const watcher = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return
          shuffle()
          watcher.disconnect()
        },
        { threshold: 0.5 }
      )
      watcher.observe(stage)
      return () => watcher.disconnect()
    },
    { scope: stage }
  )

  return null
}
