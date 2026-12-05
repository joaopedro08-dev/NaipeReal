"use client"

import { useRef, useState } from "react"
import { m } from "framer-motion"
import { TriangleAlert } from "lucide-react"

import { BidPad } from "@/components/game/espadas/bid-pad"
import { CardFace } from "@/components/game/cards/card-face"
import { RefusalMessage } from "@/components/game/refusal-message"
import { chunkEvenly, useListWidth } from "@/components/game/table/fan-layout"
import { cardName, suitOf } from "@/lib/game/domain/cards"
import {
  describeNextStep,
  explainBlockedCard,
  isMyTurn,
  nicknameOf,
} from "@/lib/game/domain/espadas/guide"
import type {
  EspadasAction,
  EspadasHints,
  EspadasState,
} from "@/lib/game/domain/espadas/types"
import { HAND_ANCHOR } from "@/lib/game/domain/table-changes"
import type { Card, PlayerId } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const MIN_STEP = 40
const MAX_FAN = 3
const FAN_BUDGET = 20
const ROW_OVERLAP = "-mt-9"
const SUIT_GAP = 8
const MAX_DROP = 12

const gapsIn = (row: readonly Card[]): number =>
  row.filter(
    (card, index) =>
      index > 0 && suitOf(card) !== suitOf(row[index - 1] as Card)
  ).length

function HandCard({
  card,
  playable,
  active,
  suggested,
  overlapping,
  margin,
  tilt,
  lift,
  trickRef,
  onPlay,
  onBlocked,
  onDropping,
}: {
  card: Card
  playable: boolean
  active: boolean
  suggested: boolean
  overlapping: boolean
  margin: number
  tilt: number
  lift: number
  trickRef: React.RefObject<HTMLDivElement | null>
  onPlay: (card: Card) => void
  onBlocked: (card: Card) => void
  onDropping: (over: boolean) => void
}) {
  const moved = useRef(false)
  const overTrick = (point: { x: number; y: number }): boolean => {
    const box = trickRef.current?.getBoundingClientRect()
    if (!box) return false
    const slack = 28
    return (
      point.x >= box.left - slack &&
      point.x <= box.right + slack &&
      point.y >= box.top - slack &&
      point.y <= box.bottom + slack
    )
  }
  const notes = [playable && "pode jogar", suggested && "sugerida"]
    .filter(Boolean)
    .join(", ")
  return (
    <m.li
      layout
      initial={false}
      style={{ marginLeft: margin }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className={cn(
        "relative focus-within:z-20 hover:z-20",
        overlapping && ROW_OVERLAP
      )}
    >
      <m.button
        type="button"
        data-card-ids={card}
        aria-label={notes ? `${cardName(card)}, ${notes}` : cardName(card)}
        aria-disabled={!playable}
        whileHover={
          playable && active
            ? { y: lift - 22, rotate: 0, scale: 1.1 }
            : undefined
        }
        whileTap={playable && active ? { scale: 0.96 } : undefined}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
        drag={playable && active}
        dragSnapToOrigin
        dragElastic={0.5}
        dragMomentum={false}
        whileDrag={{ scale: 1.1, rotate: 0, zIndex: 60 }}
        onDragStart={() => {
          moved.current = true
        }}
        onDrag={(_, info) => onDropping(overTrick(info.point))}
        onDragEnd={(_, info) => {
          onDropping(false)
          if (overTrick(info.point)) onPlay(card)
          setTimeout(() => {
            moved.current = false
          }, 0)
        }}
        onClick={() => {
          if (moved.current) return
          if (playable) onPlay(card)
          else onBlocked(card)
        }}
        style={{ rotate: tilt, y: playable && active ? lift - 10 : lift }}
        className={cn(
          "relative block touch-manipulation rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-sky-400",
          !playable && active && "brightness-[0.65] saturate-50"
        )}
      >
        <span data-deal className="block">
          <CardFace
            card={card}
            size="hand"
            className={cn(
              suggested && "hint-best",
              playable && active && !suggested && "ring-2 ring-gold/70"
            )}
          />
        </span>
      </m.button>
    </m.li>
  )
}

export function EspadasHand({
  game,
  viewerId,
  hints,
  hintsOn,
  busy,
  paused,
  refusal,
  trickRef,
  onDropping,
  onAction,
}: {
  game: EspadasState
  viewerId: PlayerId
  hints: EspadasHints | null
  hintsOn: boolean
  busy: boolean
  paused: boolean
  refusal: string | null
  trickRef: React.RefObject<HTMLDivElement | null>
  onDropping: (over: boolean) => void
  onAction: (action: EspadasAction) => void
}) {
  const [list, { width, card: cardWidth }] = useListWidth()
  const [blocked, setBlocked] = useState<{ turn: number; text: string } | null>(
    null
  )
  const myTurn = isMyTurn(game)
  const input = myTurn && !paused && !busy
  const playable = new Set(game.moves.play)
  const suggestion = hintsOn ? hints?.suggestions[0]?.action : undefined
  const suggestedCard = suggestion?.type === "play" ? suggestion.card : null
  const suggestedBid = hintsOn ? (hints?.suggestedBid ?? null) : null
  const nilAtRisk = hintsOn && hints?.nilAtRiskId ? hints.nilAtRiskId : null
  const reason = blocked?.turn === game.turnNumber ? blocked.text : null

  const minStep = Math.max(MIN_STEP, cardWidth * 0.55)
  const perRow = Math.max(1, Math.floor((width - cardWidth) / minStep) + 1)
  const rows = chunkEvenly(game.hand, perRow)

  const status = describeNextStep(game, viewerId)
  const bidding = game.moves.bid && !paused
  const showsStatus = !bidding || Boolean(refusal ?? reason ?? nilAtRisk)

  return (
    <section
      aria-label="Sua mão e ações"
      className={cn(
        "hairline felt-surface flex min-w-0 flex-col gap-2 border-t p-3 pb-5 shadow-[0_-12px_32px_-18px_rgb(0_0_0/0.6)] lg:col-start-1 lg:row-start-2 short:col-start-2 short:row-start-1 short:gap-1.5 short:overflow-y-auto short:border-t-0 short:border-l short:p-2",
        myTurn &&
          "border-t-2 border-t-gold short:border-t-0 short:border-l-2 short:border-l-gold"
      )}
    >
      {showsStatus && (
        <div className="flex min-h-10 flex-col justify-center gap-1.5">
          {refusal ? (
            <RefusalMessage>{refusal}</RefusalMessage>
          ) : reason ? (
            <RefusalMessage>{reason}</RefusalMessage>
          ) : bidding ? null : (
            <p
              aria-live="polite"
              className="min-w-0 text-sm font-medium text-balance lg:text-base"
            >
              {status}
            </p>
          )}
          {nilAtRisk && (
            <p className="flex items-center gap-1.5 text-sm font-medium text-rose-200">
              <TriangleAlert aria-hidden className="size-4 shrink-0" />O Zero de{" "}
              {nicknameOf(game, nilAtRisk)} está ganhando a vaza.
            </p>
          )}
        </div>
      )}

      {bidding && (
        <BidPad
          game={game}
          viewerId={viewerId}
          suggested={suggestedBid}
          disabled={busy}
          onBid={(amount) => onAction({ type: "bid", amount })}
        />
      )}
      <div
        ref={list}
        role="group"
        aria-label="Sua mão"
        data-anchor={HAND_ANCHOR}
        className="flex min-h-[6.5rem] flex-col items-center pt-5 short:min-h-0 short:pt-3"
      >
        <ul className="flex w-full flex-wrap items-end justify-center">
          {rows.flatMap((row, rowIndex) => {
            const gaps = gapsIn(row)
            const natural = Math.min(
              cardWidth * 0.72,
              row.length > 1
                ? (width - cardWidth - gaps * SUIT_GAP - 1) / (row.length - 1)
                : cardWidth
            )
            const middle = (row.length - 1) / 2
            const angle = Math.min(
              MAX_FAN,
              FAN_BUDGET / Math.max(row.length, 1)
            )
            const cards = row.map((card, index) => {
              const offset = index - middle
              const reach = Math.max(middle, 1)
              const previous = row[index - 1]
              const gap =
                previous && suitOf(previous) !== suitOf(card) ? SUIT_GAP : 0
              return (
                <HandCard
                  key={card}
                  overlapping={rowIndex > 0}
                  card={card}
                  playable={playable.has(card) && input}
                  active={game.phase === "playing" && myTurn && !paused}
                  suggested={suggestedCard === card}
                  margin={index === 0 ? 0 : natural - cardWidth + gap}
                  tilt={offset * angle}
                  lift={MAX_DROP * (offset / reach) ** 2}
                  trickRef={trickRef}
                  onPlay={(chosen) => {
                    setBlocked(null)
                    onAction({ type: "play", card: chosen })
                  }}
                  onBlocked={(chosen) => {
                    const text = explainBlockedCard(game, chosen)
                    if (text) setBlocked({ turn: game.turnNumber, text })
                  }}
                  onDropping={onDropping}
                />
              )
            })
            if (rowIndex === 0) return cards
            return [
              <li
                key={`quebra-${row[0]}`}
                role="presentation"
                aria-hidden
                className="h-0 basis-full"
              />,
              ...cards,
            ]
          })}
        </ul>
      </div>
    </section>
  )
}
