"use client"

import { useRef } from "react"
import { Spade } from "lucide-react"

import { gsap, prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"
import { cn } from "@/lib/utils"

const CRACK = "M26 4 L21 17 L30 24 L19 36 L27 44"

export function SpadeSeal({
  broken,
  compact = false,
}: {
  broken: boolean
  compact?: boolean
}) {
  const seal = useRef<HTMLSpanElement>(null)
  const crack = useRef<SVGPathElement>(null)
  const previous = useRef(broken)

  useGSAP(
    () => {
      const wasBroken = previous.current
      previous.current = broken
      if (!broken || wasBroken || prefersReducedMotion()) return
      const path = crack.current
      const node = seal.current
      if (!path || !node) return
      const length = path.getTotalLength()
      gsap
        .timeline()
        .fromTo(
          node,
          { scale: 1.6, rotate: -14 },
          { scale: 1, rotate: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" }
        )
        .fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 0.35, ease: "power2.out" },
          0
        )
        .to(node, {
          x: 4,
          duration: 0.06,
          repeat: 5,
          yoyo: true,
          clearProps: "x",
        })
    },
    { dependencies: [broken], scope: seal }
  )

  return (
    <div role="status" className="flex flex-col items-center gap-1 text-center">
      <span
        ref={seal}
        aria-hidden
        className={cn(
          "relative grid size-11 place-items-center rounded-full ring-2 transition-colors duration-300 lg:size-12",
          broken
            ? "bg-gold/15 text-gold ring-gold"
            : "bg-felt-deep/70 text-slate-200 ring-slate-300/40"
        )}
      >
        <Spade
          className={cn(
            "size-5 transition-transform duration-500 lg:size-6",
            broken ? "fill-gold/40" : "fill-slate-200/20"
          )}
        />
        <svg
          viewBox="0 0 48 48"
          className={cn(
            "absolute inset-0 size-full",
            broken ? "opacity-100" : "opacity-0"
          )}
        >
          <path
            ref={crack}
            d={CRACK}
            fill="none"
            stroke="var(--felt-deep)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={cn(
          "max-w-[5.5rem] text-[0.7rem] leading-tight font-medium text-felt-muted",
          compact && "max-sm:sr-only"
        )}
      >
        {broken ? "Espadas quebradas" : "Espadas intactas"}
      </span>
    </div>
  )
}
