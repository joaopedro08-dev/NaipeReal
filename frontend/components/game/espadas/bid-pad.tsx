"use client"

import { useState } from "react"
import { m } from "framer-motion"
import { Check, Skull } from "lucide-react"

import { GameButton } from "@/components/game/game-button"
import { BIDS, bidBadge } from "@/lib/game/domain/espadas/guide"
import type { EspadasState } from "@/lib/game/domain/espadas/types"
import { plural } from "@/lib/game/domain/cards"
import type { PlayerId } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

interface Choice {
  readonly turn: number
  readonly amount: number
}

const partnerOf = (game: EspadasState, viewerId: PlayerId) =>
  game.players.find(
    (player) => player.team === game.viewerTeam && player.id !== viewerId
  )

const describeContractPreview = (
  game: EspadasState,
  viewerId: PlayerId,
  amount: number
): string => {
  const partner = partnerOf(game, viewerId)
  const partnerBid = partner?.bid ?? null
  const mineCounts = amount > 0 ? amount : 0
  if (partnerBid === null) {
    return amount === 0
      ? "Zero: faça 0 vazas e ganhe 100 pontos. Com 1 vaza, perde 100."
      : `Seu parceiro ainda não deu lance. Você pede ${plural(amount, "vaza", "vazas")}.`
  }
  const total = mineCounts + Math.max(partnerBid, 0)
  if (total === 0) return "Os dois no Zero: a dupla fica sem contrato."
  const partnerText =
    partnerBid === 0 ? "parceiro no Zero" : `parceiro pediu ${partnerBid}`
  return `Contrato da dupla: ${total} (${partnerText}).`
}

export function BidPad({
  game,
  viewerId,
  suggested,
  disabled,
  onBid,
}: {
  game: EspadasState
  viewerId: PlayerId
  suggested: number | null
  disabled: boolean
  onBid: (amount: number) => void
}) {
  const [choice, setChoice] = useState<Choice | null>(null)
  const picked = choice?.turn === game.turnNumber ? choice.amount : null
  const pick = (amount: number) => setChoice({ turn: game.turnNumber, amount })

  return (
    <div className="flex flex-col gap-2">
      <ul
        aria-label="Lances de 0 a 13"
        className="grid grid-cols-7 gap-1.5 lg:grid-cols-14"
      >
        {BIDS.map((amount) => {
          const active = picked === amount
          const zero = amount === 0
          return (
            <li key={amount}>
              <m.button
                type="button"
                disabled={disabled}
                aria-pressed={active}
                aria-label={
                  zero
                    ? "Zero: nenhuma vaza, 100 pontos a mais ou a menos"
                    : `Lance de ${plural(amount, "vaza", "vazas")}`
                }
                whileTap={{ scale: 0.92 }}
                onClick={() => pick(amount)}
                className={cn(
                  "grid min-h-11 w-full place-items-center rounded-lg border border-felt-line/70 bg-felt-deep/80 font-heading text-lg font-bold tabular-nums transition-colors outline-none hover:bg-felt focus-visible:ring-[3px] focus-visible:ring-sky-400 disabled:opacity-60",
                  zero &&
                    "border-2 border-dashed border-gold/80 bg-felt-abyss/70 text-gold",
                  active &&
                    "border-solid border-gold bg-gold text-gold-foreground",
                  suggested === amount && !active && "hint-best"
                )}
              >
                {zero ? (
                  <span className="flex flex-col items-center leading-none">
                    <Skull aria-hidden className="size-4" />
                    <span className="text-[0.65rem] font-semibold">Zero</span>
                  </span>
                ) : (
                  bidBadge(amount)
                )}
              </m.button>
            </li>
          )
        })}
      </ul>

      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
        <p
          aria-live="polite"
          className="min-w-0 flex-1 text-sm text-felt-muted"
        >
          {picked === null
            ? suggested === null
              ? "Quantas vazas você faz? O Zero arrisca 100 pontos."
              : `Sugestão pela sua mão: ${suggested === 0 ? "Zero" : suggested}.`
            : describeContractPreview(game, viewerId, picked)}
        </p>
        <GameButton
          tone="gold"
          disabled={disabled || picked === null}
          onClick={() => picked !== null && onBid(picked)}
        >
          <Check aria-hidden />
          {picked === null
            ? "Dar o lance"
            : `Dar lance de ${picked === 0 ? "Zero" : picked}`}
        </GameButton>
      </div>
    </div>
  )
}
