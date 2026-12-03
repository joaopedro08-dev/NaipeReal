"use client"

import { useRef } from "react"

import { prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"

export const useChangeAnimation = <T>(
  value: T,
  scope: React.RefObject<Element | null>,
  animate: (previous: T) => void
): void => {
  const last = useRef(value)
  useGSAP(
    () => {
      const previous = last.current
      last.current = value
      if (previous === value || prefersReducedMotion()) return
      animate(previous)
    },
    { dependencies: [value], scope }
  )
}
