"use client"

import { useRef } from "react"

import { gsap, prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"
import { cn } from "@/lib/utils"

export function MauButton({
  on,
  onToggle,
}: {
  on: boolean
  onToggle: () => void
}) {
  const ring = useRef<HTMLSpanElement>(null)
  const root = useRef<HTMLButtonElement>(null)
  useGSAP(
    () => {
      const node = ring.current
      if (!node || prefersReducedMotion()) return
      if (on) {
        gsap.fromTo(
          root.current,
          { scale: 0.88 },
          { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" }
        )
        return
      }
      gsap.fromTo(
        node,
        { scale: 1, opacity: 0.7 },
        {
          scale: 1.35,
          opacity: 0,
          duration: 1.3,
          repeat: -1,
          ease: "power2.out",
        }
      )
    },
    { dependencies: [on], scope: root, revertOnUpdate: true }
  )
  return (
    <button
      ref={root}
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={cn(
        "relative inline-flex min-h-11 min-w-24 items-center justify-center gap-1.5 rounded-full px-5 font-heading text-base font-extrabold outline-none focus-visible:ring-[3px] focus-visible:ring-sky-400",
        on
          ? "bg-fuchsia-500 text-white shadow-[0_6px_20px_-6px_var(--color-fuchsia-500)]"
          : "bg-felt-deep text-fuchsia-200 ring-2 ring-fuchsia-400/70"
      )}
    >
      <span
        ref={ring}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-fuchsia-300"
      />
      Mau!
      <span className="sr-only">
        {on ? "ligado: você avisa que fica com uma carta" : "desligado"}
      </span>
    </button>
  )
}
