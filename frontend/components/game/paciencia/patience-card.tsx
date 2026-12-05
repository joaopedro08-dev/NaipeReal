"use client"

import { SuitIcon } from "@/components/game/cards/card-face"
import { isRedSuit, rankOf, suitOf } from "@/lib/game/domain/cards"
import type { Card } from "@/lib/game/domain/types"
import { useLargeCardsPreference } from "@/lib/game/infrastructure/visual-preferences"
import { cn } from "@/lib/utils"

export const SLOT = "block aspect-[5/7] w-full rounded-[0.4rem] lg:rounded-lg"

export function PatienceFace({
  card,
  className,
}: {
  card: Card
  className?: string
}) {
  const suit = suitOf(card)
  const large = useLargeCardsPreference()
  return (
    <span
      aria-hidden
      className={cn(
        SLOT,
        "playing-card relative overflow-hidden shadow-card ring-1 ring-black/25",
        isRedSuit(suit) ? "text-suit-red" : "text-suit-black",
        className
      )}
    >
      <span className="absolute inset-x-1 top-0.5 flex items-center justify-between gap-0.5 lg:inset-x-1.5 lg:top-1">
        <span
          className={cn(
            "font-heading leading-none font-bold tracking-tighter",
            large ? "text-xl lg:text-3xl" : "text-base lg:text-2xl"
          )}
        >
          {rankOf(card)}
        </span>
        <SuitIcon
          suit={suit}
          className={large ? "size-3.5 lg:size-5" : "size-3 lg:size-4"}
        />
      </span>
      <SuitIcon
        suit={suit}
        className="absolute bottom-[9%] left-1/2 size-[48%] -translate-x-1/2"
      />
    </span>
  )
}

export function PatienceBack({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        SLOT,
        "card-back shadow-card ring-1 ring-black/40",
        className
      )}
    />
  )
}
