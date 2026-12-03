"use client"

import { useEffect, useLayoutEffect, useRef } from "react"

import { dealCards, planFlights } from "@/components/game/table/card-anchors"
import { flightBoard } from "@/components/game/table/flight-board"
import type { FlightPlan } from "@/components/game/table/flight-board"
import { prefersReducedMotion } from "@/lib/animation/gsap"
import { describeMauMauMoves } from "@/lib/game/domain/mau-mau/flights"
import type { MauMauState } from "@/lib/game/domain/mau-mau/types"
import type { PlayerId } from "@/lib/game/domain/types"
import { gameSession } from "@/lib/game/session"

export const useMauMauEffects = (
  game: MauMauState,
  viewerId: PlayerId,
  matchStartsAt: number | null
) => {
  const shown = useRef(game)
  const startsAt = useRef(matchStartsAt)
  const pending = useRef<readonly FlightPlan[] | null>(null)

  useEffect(
    () =>
      gameSession.subscribe(() => {
        const next = gameSession.getState().room?.game
        const previous = shown.current
        if (next?.kind !== "mau-mau" || next === previous) return
        shown.current = next
        pending.current = prefersReducedMotion()
          ? []
          : planFlights(describeMauMauMoves(previous, next, viewerId))
      }),
    [viewerId]
  )

  useLayoutEffect(() => {
    const flights = pending.current
    if (!flights) return
    pending.current = null
    flightBoard.launch(flights)
  }, [game])

  const dealtOnMount = useRef(game.turnNumber === 1)

  useLayoutEffect(() => {
    if (!dealtOnMount.current || prefersReducedMotion()) return
    dealtOnMount.current = false
    const waitMs = (startsAt.current ?? 0) - Date.now()
    dealCards(Math.max(0, waitMs) / 1000)
  }, [])
}
