"use client"

import { useRef } from "react"
import { m } from "framer-motion"

import { CardBack, CardFace } from "@/components/game/cards/card-face"
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/animation/gsap"
import { cardName } from "@/lib/game/domain/cards"
import type { Card } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"
import { useLargeCardsPreference } from "@/lib/game/infrastructure/visual-preferences"

export const CARD_SIZES = {
  small:
    "h-14 w-10 [&>span]:text-base [&>svg]:size-4 lg:h-14 lg:w-10 lg:[&>span]:text-base lg:[&>svg]:size-4",
  medium:
    "h-[4.5rem] w-[3.25rem] [&>span]:text-lg [&>svg]:size-5 lg:h-20 lg:w-14 lg:[&>span]:text-xl lg:[&>svg]:size-6",
  large:
    "h-24 w-[4.25rem] [&>span]:text-xl [&>svg]:size-7 lg:h-28 lg:w-20 lg:[&>span]:text-2xl lg:[&>svg]:size-8",
} as const

export type CardSize = keyof typeof CARD_SIZES

const LARGE_CARD_SIZES: Readonly<Record<CardSize, string>> = {
  small:
    "h-[4.25rem] w-12 [&>span]:text-lg [&>svg]:size-5 lg:h-[4.25rem] lg:w-12 lg:[&>span]:text-lg lg:[&>svg]:size-5",
  medium:
    "h-24 w-[4.25rem] [&>span]:text-xl [&>svg]:size-7 lg:h-28 lg:w-20 lg:[&>span]:text-2xl lg:[&>svg]:size-8",
  large:
    "h-28 w-20 [&>span]:text-2xl [&>svg]:size-8 lg:h-32 lg:w-[5.5rem] lg:[&>span]:text-3xl lg:[&>svg]:size-9",
}

const LARGE_OVERLAPS: Readonly<Record<CardSize, string>> = {
  small: "-ml-7",
  medium: "-ml-9 lg:-ml-11",
  large: "-ml-12 lg:-ml-14",
}

const sizeClass = (size: CardSize, large: boolean): string =>
  large ? LARGE_CARD_SIZES[size] : CARD_SIZES[size]

const OVERLAPS: Readonly<Record<CardSize, string>> = {
  small: "-ml-6",
  medium: "-ml-7 lg:-ml-8",
  large: "-ml-10 lg:-ml-12",
}

export function DealtCard({
  card,
  index,
  size,
  sideways = false,
}: {
  card: Card
  index: number
  size: CardSize
  sideways?: boolean
}) {
  const largeCards = useLargeCardsPreference()
  return (
    <m.li
      initial={{ y: -90, x: 60, rotate: -25, opacity: 0 }}
      animate={{
        y: 0,
        x: 0,
        rotate: sideways ? 90 : index % 2 === 0 ? -3 : 3,
        opacity: 1,
      }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 22,
      }}
      className={cn(
        "relative",
        sideways ? "mx-3 self-center" : index > 0 && overlapOf(size, largeCards)
      )}
    >
      <CardFace
        card={card}
        size="pile"
        aria-label={cardName(card)}
        className={sizeClass(size, largeCards)}
      />
    </m.li>
  )
}

export function FlipCard({ card, size }: { card: Card; size: CardSize }) {
  const largeCards = useLargeCardsPreference()
  const flipper = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (!flipper.current || prefersReducedMotion()) return
    gsap.fromTo(
      flipper.current,
      { rotateY: 180, scale: 1.08 },
      { rotateY: 0, scale: 1, duration: 0.7, ease: "back.out(1.5)" }
    )
  })
  return (
    <div className="[perspective:700px]">
      <div ref={flipper} className="relative [transform-style:preserve-3d]">
        <CardFace
          card={card}
          size="pile"
          aria-label={cardName(card)}
          className={cn(
            sizeClass(size, largeCards),
            "[backface-visibility:hidden]"
          )}
        />
        <CardBack
          className={cn(
            sizeClass(size, largeCards),
            "absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]"
          )}
        />
      </div>
    </div>
  )
}

export function HiddenCard({ size }: { size: CardSize }) {
  const largeCards = useLargeCardsPreference()
  return (
    <m.span
      role="img"
      aria-label="Carta escondida da banca"
      initial={{ y: -90, x: 60, rotate: -25, opacity: 0 }}
      animate={{ y: 0, x: 0, rotate: 3, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.24 }}
      className="block"
    >
      <CardBack className={sizeClass(size, largeCards)} />
    </m.span>
  )
}

export const overlapOf = (size: CardSize, large: boolean): string =>
  large ? LARGE_OVERLAPS[size] : OVERLAPS[size]
