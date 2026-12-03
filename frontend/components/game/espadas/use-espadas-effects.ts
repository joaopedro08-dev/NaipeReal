"use client"

import { useEffect, useLayoutEffect, useRef } from "react"

import { dealCards, planFlights } from "@/components/game/table/card-anchors"
import { flightBoard } from "@/components/game/table/flight-board"
import type { FlightPlan } from "@/components/game/table/flight-board"
import { prefersReducedMotion } from "@/lib/animation/gsap"
import {
  dealsNewHand,
  describeEspadasMoves,
} from "@/lib/game/domain/espadas/flights"
import type { EspadasState } from "@/lib/game/domain/espadas/types"
import type { PlayerId } from "@/lib/game/domain/types"
import { gameSession } from "@/lib/game/session"

interface Pending {
  readonly flights: readonly FlightPlan[]
  readonly deal: boolean
}

export const useEspadasEffects = (
  game: EspadasState,
  viewerId: PlayerId,
  matchStartsAt: number | null
) => {
  const shown = useRef(game)
  const startsAt = useRef(matchStartsAt)
  const pending = useRef<Pending | null>(null)

  useEffect(
    () =>
      gameSession.subscribe(() => {
        const next = gameSession.getState().room?.game
        const previous = shown.current
        if (next?.kind !== "espadas" || next === previous) return
        shown.current = next
        pending.current = prefersReducedMotion()
          ? { flights: [], deal: false }
          : {
              flights: planFlights(
                describeEspadasMoves(previous, next, viewerId)
              ),
              deal: dealsNewHand(previous, next),
            }
      }),
    [viewerId]
  )

  useLayoutEffect(() => {
    const changes = pending.current
    if (!changes) return
    pending.current = null
    flightBoard.launch(changes.flights)
    if (changes.deal) dealCards(0)
  }, [game])

  const dealtOnMount = useRef(game.handNumber === 1 && game.phase === "bidding")

  useLayoutEffect(() => {
    if (!dealtOnMount.current || prefersReducedMotion()) return
    dealtOnMount.current = false
    const waitMs = (startsAt.current ?? 0) - Date.now()
    dealCards(Math.max(0, waitMs) / 1000)
  }, [])
}
