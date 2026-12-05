"use client"

import { useEffect, useRef } from "react"

const successorOf = (
  root: HTMLElement,
  node: HTMLElement
): HTMLElement | null => {
  if (node.isConnected && !node.matches(":disabled")) return node
  const card = node.dataset.flipId
  const moved = card
    ? root.querySelector(`[data-flip-id="${card}"]`)?.closest("button")
    : null
  return moved ?? root.querySelector<HTMLElement>("button[data-stock]")
}

export const useFocusReturn = (
  root: React.RefObject<HTMLDivElement | null>,
  settled: boolean
) => {
  const origin = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const node = origin.current
    if (!settled || !node || !root.current) return
    origin.current = null
    if (document.activeElement !== document.body) return
    successorOf(root.current, node)?.focus()
  }, [root, settled])

  return () => {
    const active = document.activeElement
    origin.current =
      active instanceof HTMLElement && active.matches(":focus-visible")
        ? active
        : null
  }
}
