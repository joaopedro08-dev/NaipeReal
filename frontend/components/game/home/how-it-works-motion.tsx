"use client"

import { gsap, MOTION_OK, useGSAP } from "@/lib/animation/landing-gsap"

const PIECE_MOTIONS: readonly (readonly [string, gsap.TweenVars])[] = [
  [
    "flip",
    {
      rotateX: -90,
      opacity: 0,
      duration: 0.5,
      ease: "back.out(1.6)",
      stagger: 0.07,
    },
  ],
  [
    "pop",
    {
      scale: 0.85,
      y: 10,
      opacity: 0,
      duration: 0.45,
      ease: "back.out(1.8)",
      stagger: 0.25,
    },
  ],
  [
    "deal",
    {
      y: -36,
      rotate: -28,
      opacity: 0,
      duration: 0.45,
      ease: "power3.out",
      stagger: { each: 0.06, grid: [3, 3], axis: "x" },
    },
  ],
]

export function HowItWorksMotion({ section }: { section: HTMLElement }) {
  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add(MOTION_OK, () => {
        const list = section.querySelector("ol")
        gsap.fromTo(
          "[data-rail]",
          { scale: 0 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: list,
              start: "top 78%",
              end: "bottom 62%",
              scrub: 0.6,
            },
          }
        )
        for (const step of gsap.utils.toArray<HTMLElement>("[data-step]")) {
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: step, start: "top 82%", once: true },
          })
          for (const [kind, motion] of PIECE_MOTIONS) {
            const pieces = step.querySelectorAll(`[data-piece='${kind}']`)
            if (pieces.length > 0) timeline.from(pieces, motion, 0)
          }
        }
      })
      return () => media.revert()
    },
    { scope: section }
  )

  return null
}
