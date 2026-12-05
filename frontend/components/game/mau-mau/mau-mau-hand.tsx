"use client"

import { useRef, useState } from "react"
import { m } from "framer-motion"
import { Hand, Layers } from "lucide-react"

import { MauButton } from "@/components/game/mau-mau/mau-button"
import { SuitPicker } from "@/components/game/mau-mau/suit-picker"
import { CardFace } from "@/components/game/cards/card-face"
import { GameButton } from "@/components/game/game-button"
import { RefusalMessage } from "@/components/game/refusal-message"
import { chunkEvenly, useListWidth } from "@/components/game/table/fan-layout"
import { cardName } from "@/lib/game/domain/cards"
import { HAND_ANCHOR } from "@/lib/game/domain/table-changes"
import {
  canCallMau,
  describeNextStep,
  needsSuit,
} from "@/lib/game/domain/mau-mau/guide"
import type {
  MauMauAction,
  MauMauHints,
  MauMauState,
} from "@/lib/game/domain/mau-mau/types"
import type { Card, PlayerId, Suit } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

const MIN_STEP = 44
const MAX_FAN = 3.2
const FAN_BUDGET = 22
const ROW_OVERLAP = "-mt-9"

interface Pending {
  readonly turn: number
  readonly card: Card
}

interface MauChoice {
  readonly turn: number
  readonly on: boolean
}

function HandCard({
  card,
  playable,
  fresh,
  suggested,
  overlapping,
  margin,
  tilt,
  lift,
  discardRef,
  onPlay,
  onDropping,
}: {
  card: Card
  playable: boolean
  fresh: boolean
  suggested: boolean
  overlapping: boolean
  margin: number
  tilt: number
  lift: number
  discardRef: React.RefObject<HTMLDivElement | null>
  onPlay: (card: Card) => void
  onDropping: (over: boolean) => void
}) {
  const moved = useRef(false)
  const overDiscard = (point: { x: number; y: number }): boolean => {
    const box = discardRef.current?.getBoundingClientRect()
    if (!box) return false
    const slack = 24
    return (
      point.x >= box.left - slack &&
      point.x <= box.right + slack &&
      point.y >= box.top - slack &&
      point.y <= box.bottom + slack
    )
  }
  const notes = [
    playable && "pode jogar",
    fresh && "carta nova",
    suggested && "sugerida",
  ]
    .filter(Boolean)
    .join(", ")
  return (
    <m.li
      layout
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      style={{ marginLeft: margin }}
      className={cn(
        "relative focus-within:z-20 hover:z-20",
        overlapping && ROW_OVERLAP
      )}
    >
      <m.button
        type="button"
        data-card-ids={card}
        aria-label={notes ? `${cardName(card)}, ${notes}` : cardName(card)}
        whileHover={
          playable ? { y: lift - 22, rotate: 0, scale: 1.1 } : undefined
        }
        whileTap={playable ? { scale: 0.96 } : undefined}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
        drag={playable}
        dragSnapToOrigin
        dragElastic={0.5}
        dragMomentum={false}
        whileDrag={{ scale: 1.1, rotate: 0, zIndex: 60 }}
        onDragStart={() => {
          moved.current = true
        }}
        onDrag={(_, info) => onDropping(overDiscard(info.point))}
        onDragEnd={(_, info) => {
          onDropping(false)
          if (overDiscard(info.point)) onPlay(card)
          setTimeout(() => {
            moved.current = false
          }, 0)
        }}
        onClick={() => {
          if (!moved.current) onPlay(card)
        }}
        style={{ rotate: tilt, y: playable ? lift - 10 : lift }}
        className={cn(
          "relative block touch-manipulation rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-sky-400",
          !playable && "brightness-[0.65] saturate-50"
        )}
      >
        <span data-deal className="block">
          <CardFace
            card={card}
            size="hand"
            className={cn(
              suggested && "hint-best",
              playable && !suggested && "ring-2 ring-gold/70"
            )}
          />
        </span>
        {fresh && (
          <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-sky-400 px-1.5 py-0.5 text-[0.6rem] leading-none font-bold text-sky-950 shadow">
            nova
          </span>
        )}
      </m.button>
    </m.li>
  )
}

export function MauMauHand({
  game,
  viewerId,
  hints,
  hintsOn,
  busy,
  refusal,
  discardRef,
  onDropping,
  onAction,
}: {
  game: MauMauState
  viewerId: PlayerId
  hints: MauMauHints | null
  hintsOn: boolean
  busy: boolean
  refusal: string | null
  discardRef: React.RefObject<HTMLDivElement | null>
  onDropping: (over: boolean) => void
  onAction: (action: MauMauAction) => void
}) {
  const [list, { width, card: cardWidth }] = useListWidth()
  const [pending, setPending] = useState<Pending | null>(null)
  const [mau, setMau] = useState<MauChoice | null>(null)
  const myTurn = game.currentPlayerId === viewerId && game.endReason === null
  const playable = new Set(myTurn ? game.moves.play : [])
  const suggestion = hints?.suggestions[0]?.action
  const suggestedCard =
    suggestion?.type === "play" && hintsOn ? suggestion.card : null
  const mauOn = mau?.turn === game.turnNumber && mau.on
  const showMau = myTurn && canCallMau(game)
  const picking = pending?.turn === game.turnNumber ? pending : null

  const minStep = Math.max(MIN_STEP, cardWidth * 0.6)
  const perRow = Math.max(1, Math.floor((width - cardWidth) / minStep) + 1)
  const rows = chunkEvenly(game.hand, perRow)

  const send = (card: Card, suit?: Suit) =>
    onAction({
      type: "play",
      card,
      ...(suit ? { suit } : {}),
      ...(game.hand.length === 2 ? { callMau: mauOn } : {}),
    })

  const choose = (card: Card) => {
    if (!myTurn || busy) return
    if (playable.has(card) && needsSuit(card, game.hand.length)) {
      setPending({ turn: game.turnNumber, card })
      return
    }
    send(card)
  }

  const status = picking
    ? `${cardName(picking.card)}: escolha o novo naipe.`
    : describeNextStep(game, viewerId)

  const drawLabel =
    game.penalty > 0 ? `Comprar ${game.penalty} cartas` : "Comprar do monte"

  return (
    <section
      aria-label="Sua mão e ações"
      className={cn(
        "hairline felt-surface flex min-w-0 flex-col gap-2 border-t p-3 pb-4 shadow-[0_-12px_32px_-18px_rgb(0_0_0/0.6)] lg:col-start-1 lg:row-start-2 short:col-start-2 short:row-start-1 short:overflow-y-auto short:border-t-0 short:border-l",
        myTurn &&
          "border-t-2 border-t-gold short:border-t-0 short:border-l-2 short:border-l-gold"
      )}
    >
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2">
        {refusal ? (
          <RefusalMessage>{refusal}</RefusalMessage>
        ) : (
          <p
            aria-live="polite"
            className="min-w-0 flex-1 text-sm font-medium text-balance lg:text-base"
          >
            {status}
          </p>
        )}
        {showMau && !picking && (
          <MauButton
            on={mauOn}
            onToggle={() => setMau({ turn: game.turnNumber, on: !mauOn })}
          />
        )}
      </div>

      <div
        ref={list}
        role="group"
        aria-label="Sua mão"
        data-anchor={HAND_ANCHOR}
        className="flex min-h-[6.5rem] flex-col items-center pt-5"
      >
        <ul className="flex w-full flex-wrap items-end justify-center">
          {rows.flatMap((row, rowIndex) => {
            const natural = Math.min(
              cardWidth * 0.72,
              row.length > 1
                ? (width - cardWidth - 1) / (row.length - 1)
                : cardWidth
            )
            const middle = (row.length - 1) / 2
            const angle = Math.min(
              MAX_FAN,
              FAN_BUDGET / Math.max(row.length, 1)
            )
            const cards = row.map((card, index) => {
              const offset = index - middle
              return (
                <HandCard
                  key={card}
                  overlapping={rowIndex > 0}
                  card={card}
                  playable={playable.has(card)}
                  fresh={myTurn && game.drawnCard === card}
                  suggested={suggestedCard === card}
                  margin={index === 0 ? 0 : natural - cardWidth}
                  tilt={offset * angle}
                  lift={Math.abs(offset) ** 2 * 1.4}
                  discardRef={discardRef}
                  onPlay={choose}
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

      {picking && (
        <SuitPicker
          card={picking.card}
          suggested={hintsOn ? (hints?.suit ?? null) : null}
          disabled={busy}
          onPick={(suit) => {
            setPending(null)
            send(picking.card, suit)
          }}
          onCancel={() => setPending(null)}
        />
      )}
      {!picking && myTurn && (
        <div className="flex flex-wrap gap-2 sm:justify-center">
          {game.moves.draw && (
            <GameButton
              tone={suggestion?.type === "draw" && hintsOn ? "gold" : "felt"}
              disabled={busy}
              onClick={() => onAction({ type: "draw" })}
              className="flex-1 sm:flex-none"
            >
              <Layers aria-hidden />
              {drawLabel}
            </GameButton>
          )}
          {game.moves.pass && (
            <GameButton
              disabled={busy}
              onClick={() => onAction({ type: "pass" })}
              className="flex-1 sm:flex-none"
            >
              <Hand aria-hidden />
              Ficar com a carta e passar
            </GameButton>
          )}
        </div>
      )}
    </section>
  )
}
