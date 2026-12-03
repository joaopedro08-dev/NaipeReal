"use client"

import { useRef } from "react"
import { Ban } from "lucide-react"

import { gsap, prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"

export function SkipBanner({
  message,
  turn,
}: {
  message: string | null
  turn: number
}) {
  const banner = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const node = banner.current
      if (!node || prefersReducedMotion()) return
      gsap
        .timeline()
        .fromTo(
          node,
          { y: -18, scale: 0.85, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" }
        )
        .fromTo(
          node.querySelector("svg"),
          { rotate: -120 },
          { rotate: 0, duration: 0.6, ease: "power3.out" },
          0
        )
    },
    { dependencies: [turn, message], scope: banner }
  )
  if (!message) return null
  return (
    <div
      ref={banner}
      role="status"
      className="absolute top-2 left-1/2 z-10 flex max-w-[92%] -translate-x-1/2 items-center gap-2 rounded-full bg-rose-500/90 px-3.5 py-1.5 text-sm font-semibold text-white shadow-lift ring-1 ring-white/30"
    >
      <Ban aria-hidden className="size-4 shrink-0" />
      <span className="truncate">{message}</span>
    </div>
  )
}
