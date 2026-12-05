"use client"

import { useRef } from "react"

import {
  gsap,
  prefersReducedMotion,
  SplitText,
  useGSAP,
} from "@/lib/animation/gsap"
import { formatScore } from "@/lib/game/domain/podium"

const CONFETTI_PIECES = 36
const SUIT_GLYPHS = ["♠", "♥", "♦", "♣"] as const

const launchConfetti = (stage: HTMLElement): (() => void) => {
  const originX = stage.clientWidth / 2
  const glyphs: HTMLSpanElement[] = []
  for (let piece = 0; piece < CONFETTI_PIECES; piece++) {
    const glyph = document.createElement("span")
    glyphs.push(glyph)
    glyph.textContent = SUIT_GLYPHS[piece % SUIT_GLYPHS.length] as string
    glyph.className = "confetti-piece"
    stage.appendChild(glyph)
    gsap.set(glyph, { x: originX, y: stage.clientHeight * 0.3 })
    gsap.to(glyph, {
      duration: gsap.utils.random(1.8, 3),
      rotation: gsap.utils.random(-540, 540),
      opacity: 0,
      ease: "none",
      physics2D: {
        velocity: gsap.utils.random(320, 820),
        angle: gsap.utils.random(200, 340),
        gravity: 620,
      },
      onComplete: () => glyph.remove(),
    })
  }
  return () => {
    for (const glyph of glyphs) glyph.remove()
  }
}

const countUp = (counter: HTMLElement): gsap.core.Tween | null => {
  const digits = counter.firstChild
  const target = Number(counter.dataset.count)
  if (!digits || !Number.isFinite(target) || target === 0) return null
  const state = { value: 0 }
  digits.nodeValue = formatScore(0)
  return gsap.to(state, {
    value: target,
    duration: Math.min(1.6, 0.7 + target / 1500),
    ease: "power2.out",
    onUpdate: () => {
      digits.nodeValue = formatScore(Math.round(state.value))
    },
  })
}

const placeOf = (card: HTMLElement): number => Number(card.dataset.place)

export const useVictoryShow = (viewerWon: boolean) => {
  const stage = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)

  useGSAP(
    () => {
      const root = stage.current
      if (!root || !title.current || prefersReducedMotion()) return
      const cards = gsap.utils
        .toArray<HTMLElement>("[data-podium-card]", root)
        .sort((first, second) => placeOf(second) - placeOf(first))
      const counters = gsap.utils.toArray<HTMLElement>("[data-count]", root)
      const split = SplitText.create(title.current, { type: "words,chars" })
      let stopConfetti: (() => void) | null = null

      const show = gsap.timeline({ defaults: { ease: "power3.out" } })
      show.from(split.chars, {
        y: 36,
        opacity: 0,
        rotation: () => gsap.utils.random(-14, 14),
        duration: 0.5,
        ease: "back.out(2)",
        stagger: 0.022,
      })
      show.from(
        "[data-step]",
        {
          scaleY: 0,
          transformOrigin: "50% 100%",
          duration: 0.4,
          stagger: 0.08,
        },
        0.15
      )
      cards.forEach((card, order) => {
        show.fromTo(
          card,
          {
            y: -220,
            x: () => gsap.utils.random(-60, 60),
            rotation: () => gsap.utils.random(-28, 28),
            rotationY: 180,
          },
          {
            y: 0,
            x: 0,
            rotation: 0,
            duration: 0.5,
          },
          order === 0 ? 0.35 : ">-0.22"
        )
        if (card.parentElement) {
          show.from(card.parentElement, { autoAlpha: 0, duration: 0.2 }, "<")
        }
        show.to(
          card,
          { rotationY: 0, duration: 0.45, ease: "back.out(1.7)" },
          ">-0.1"
        )
      })
      show.addLabel("placar")
      for (const counter of counters) {
        const tween = countUp(counter)
        if (tween) show.add(tween, "placar")
      }
      show.from(
        "[data-crown]",
        { scale: 0, rotation: -45, duration: 0.5, ease: "back.out(3)" },
        "placar+=0.2"
      )
      show.from(
        "[data-reveal]",
        { y: 28, opacity: 0, duration: 0.5, stagger: 0.1 },
        "placar"
      )
      if (viewerWon) {
        show.add(() => {
          stopConfetti = launchConfetti(root)
        }, "placar+=0.25")
      }

      return () => stopConfetti?.()
    },
    { scope: stage, dependencies: [viewerWon] }
  )

  return { stage, title }
}
