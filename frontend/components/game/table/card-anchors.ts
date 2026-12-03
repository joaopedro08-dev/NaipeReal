import type { FlightPlan } from "@/components/game/table/flight-board"
import { gsap } from "@/lib/animation/gsap"
import { DECK_ANCHOR } from "@/lib/game/domain/table-changes"
import type { CardMove } from "@/lib/game/domain/table-changes"

export const rectOfAnchor = (anchor: string): DOMRect | null =>
  (
    document.querySelector(`[data-anchor="${anchor}"] [data-landing]`) ??
    document.querySelector(`[data-anchor="${anchor}"]`)
  )?.getBoundingClientRect() ?? null

const rectOfOrigin = ({ card, from }: CardMove): DOMRect | null =>
  (card &&
    document
      .querySelector(`[data-card-ids~="${card}"]`)
      ?.getBoundingClientRect()) ||
  rectOfAnchor(from)

export const planFlights = (
  moves: readonly CardMove[]
): readonly FlightPlan[] =>
  moves.flatMap((move) => {
    const from = rectOfOrigin(move)
    return from ? [{ card: move.card, from, toAnchor: move.to }] : []
  })

export const dealCards = (delaySeconds: number) => {
  const deck = rectOfAnchor(DECK_ANCHOR)
  if (!deck) return
  gsap.from("[data-deal]", {
    delay: delaySeconds,
    x: (_: number, element: Element) =>
      deck.left - element.getBoundingClientRect().left,
    y: (_: number, element: Element) =>
      deck.top - element.getBoundingClientRect().top,
    rotation: () => gsap.utils.random(-25, 25),
    opacity: 0,
    duration: 0.45,
    ease: "back.out(1.4)",
    stagger: 0.04,
    clearProps: "transform,opacity",
  })
}
