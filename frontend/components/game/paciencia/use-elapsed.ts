"use client"

import { useCallback, useSyncExternalStore } from "react"

import { elapsedSeconds } from "@/lib/game/domain/paciencia/guide"

const TICK_MS = 250

const subscribeToClock = (listener: () => void): (() => void) => {
  const interval = window.setInterval(listener, TICK_MS)
  return () => window.clearInterval(interval)
}

const noTime = (): number => 0

export const useElapsed = (
  startsAt: number | null,
  endedAt: number | null
): number => {
  const read = useCallback(
    () => elapsedSeconds(startsAt, endedAt, Date.now()),
    [startsAt, endedAt]
  )
  return useSyncExternalStore(subscribeToClock, read, noTime)
}
