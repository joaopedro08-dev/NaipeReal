"use client"

import { useLayoutEffect, useRef, useState } from "react"

export const chunkEvenly = <T>(
  items: readonly T[],
  perRow: number
): readonly (readonly T[])[] => {
  const rows = Math.max(1, Math.ceil(items.length / perRow))
  const size = Math.ceil(items.length / rows)
  return Array.from({ length: rows }, (_, row) =>
    items.slice(row * size, (row + 1) * size)
  )
}

export const useListWidth = () => {
  const list = useRef<HTMLDivElement>(null)
  const [metrics, setMetrics] = useState({
    width: Number.POSITIVE_INFINITY,
    card: 56,
  })
  useLayoutEffect(() => {
    const node = list.current
    if (!node) return
    const measure = () => {
      const first = node.querySelector("button")
      setMetrics({ width: node.clientWidth, card: first?.offsetWidth ?? 56 })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [list, metrics] as const
}
