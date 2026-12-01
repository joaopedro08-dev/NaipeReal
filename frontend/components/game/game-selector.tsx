"use client"

import { useState } from "react"
import { Check, ChevronsUpDown, Clock, Users, X } from "lucide-react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { CardFace } from "@/components/game/cards/card-face"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import {
  describePlayerCounts,
  gameInfo,
  GAMES,
} from "@/lib/game/domain/catalog"
import type { GameInfo } from "@/lib/game/domain/catalog"
import type { GameId } from "@/lib/game/domain/types"
import { cn } from "@/lib/utils"

function CardFan({ game, lifted }: { game: GameInfo; lifted: boolean }) {
  return (
    <span aria-hidden className="flex shrink-0 -space-x-6 pl-1">
      {game.sample.map((card, index) => (
        <CardFace
          key={card}
          card={card}
          size="flying"
          className={cn(
            "h-14 w-10 text-xs shadow-md transition-transform duration-300 ease-deal",
            index === 0 && "-rotate-6",
            index === 2 && "rotate-6",
            lifted && index === 1 && "-translate-y-1"
          )}
        />
      ))}
    </span>
  )
}

function GameOption({
  game,
  checked,
  fits,
}: {
  game: GameInfo
  checked: boolean
  fits: boolean
}) {
  return (
    <RadioGroupPrimitive.Item
      value={game.id}
      aria-label={`${game.name}: ${describePlayerCounts(game)}, ${game.deck}`}
      className={cn(
        "group/option flex w-full min-w-0 items-center gap-3 rounded-xl border-2 border-border bg-card p-3 text-left transition-[border-color,background-color,transform] duration-200 ease-deal outline-none hover:border-gold/60 focus-visible:ring-[3px] focus-visible:ring-sky-400 active:scale-[0.99]",
        checked && "border-gold bg-gold/15 shadow-md"
      )}
    >
      <CardFan game={game} lifted={checked} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-start gap-2">
          <span className="min-w-0 font-heading text-lg leading-tight font-bold text-balance">
            {game.name}
          </span>
          {checked && (
            <Check
              aria-hidden
              className="ml-auto size-5 shrink-0 rounded-full bg-gold p-0.5 text-gold-foreground"
            />
          )}
        </span>
        <span className="text-sm text-muted-foreground">{game.tagline}</span>
        <span className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <Badge
            variant={fits ? "secondary" : "outline"}
            className={cn(
              "h-6 gap-1 text-xs",
              !fits && "border-amber-500/60 text-amber-700 dark:text-amber-300"
            )}
          >
            <Users aria-hidden className="size-3" />
            {describePlayerCounts(game)}
          </Badge>
          <Badge variant="secondary" className="h-6 gap-1 text-xs">
            <Clock aria-hidden className="size-3" />
            {game.turnSeconds} s por jogada
          </Badge>
          <Badge variant="outline" className="h-6 text-xs">
            {game.mode}
          </Badge>
        </span>
      </span>
    </RadioGroupPrimitive.Item>
  )
}

function GroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="px-1 pt-1 font-heading text-sm font-semibold text-muted-foreground">
      {children}
    </h3>
  )
}

function GameCatalog({
  value,
  playerCount,
  onSelect,
}: {
  value: GameId
  playerCount: number | null
  onSelect: (gameId: GameId) => void
}) {
  const fitsTable = (game: GameInfo) =>
    playerCount === null || game.playerCounts.includes(playerCount)
  const fitting = GAMES.filter(fitsTable)
  const waiting = GAMES.filter((game) => !fitsTable(game))
  const people = playerCount === 1 ? "1 jogador" : `${playerCount} jogadores`

  return (
    <RadioGroupPrimitive.Root
      aria-label="Jogos disponíveis"
      value={value}
      onValueChange={(next) => onSelect(next as GameId)}
      className="flex min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain px-4 pb-4"
    >
      {playerCount !== null && waiting.length > 0 && (
        <GroupTitle>Dá para jogar agora, com {people}</GroupTitle>
      )}
      {fitting.map((game) => (
        <GameOption
          key={game.id}
          game={game}
          checked={game.id === value}
          fits
        />
      ))}
      {waiting.length > 0 && (
        <>
          <GroupTitle>Pedem outro número de jogadores</GroupTitle>
          {waiting.map((game) => (
            <GameOption
              key={game.id}
              game={game}
              checked={game.id === value}
              fits={false}
            />
          ))}
        </>
      )}
    </RadioGroupPrimitive.Root>
  )
}

const TRIGGER_TONES = {
  panel: {
    box: "border-gold/70 bg-gold/10 hover:bg-gold/15",
    detail: "text-muted-foreground",
    pill: "bg-background/70 ring-border",
  },
  felt: {
    box: "border-gold/60 bg-felt-deep/80 text-felt-foreground hover:bg-felt-deep",
    detail: "text-felt-muted",
    pill: "bg-felt-abyss/70 ring-felt-line",
  },
} as const

type TriggerTone = keyof typeof TRIGGER_TONES

function SelectorTrigger({
  game,
  disabled,
  label,
  tone,
  onOpen,
}: {
  game: GameInfo
  disabled: boolean
  label: string
  tone: TriggerTone
  onOpen: () => void
}) {
  const colors = TRIGGER_TONES[tone]
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={`${label}: ${game.name}. Trocar de jogo`}
      className={cn(
        "group/trigger flex w-full min-w-0 items-center gap-3 rounded-xl border-2 p-3 text-left transition-[border-color,background-color,transform] duration-200 ease-deal outline-none hover:border-gold focus-visible:ring-[3px] focus-visible:ring-sky-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65",
        colors.box
      )}
    >
      <CardFan game={game} lifted />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-heading text-lg leading-tight font-bold text-balance">
          {game.name}
        </span>
        <span className={cn("text-sm", colors.detail)}>
          {describePlayerCounts(game)}, {game.turnSeconds} s por jogada
        </span>
      </span>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center gap-1 rounded-full text-sm font-semibold ring-1 transition-colors group-hover/trigger:ring-gold/60 sm:size-auto sm:px-2.5 sm:py-1",
          colors.pill
        )}
      >
        <span className="hidden sm:inline">Trocar</span>
        <ChevronsUpDown aria-hidden className="size-4" />
      </span>
    </button>
  )
}

function CloseButton(props: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      aria-label="Fechar"
      className="absolute top-2 right-2 z-10 size-11"
      {...props}
    >
      <X aria-hidden className="size-5" />
    </Button>
  )
}

const TITLE = "Escolha o jogo"
const DESCRIPTION = "Dá para trocar até a partida começar."

export function GameSelector({
  value,
  onChange,
  disabled = false,
  playerCount = null,
  label = "Jogo da sala",
  tone = "panel",
}: {
  value: GameId
  onChange: (gameId: GameId) => void
  disabled?: boolean
  playerCount?: number | null
  label?: string
  tone?: TriggerTone
}) {
  const [open, setOpen] = useState(false)
  const mobile = useIsMobile()
  const select = (gameId: GameId) => {
    setOpen(false)
    if (gameId !== value) onChange(gameId)
  }
  const catalog = (
    <GameCatalog value={value} playerCount={playerCount} onSelect={select} />
  )

  return (
    <>
      <SelectorTrigger
        game={gameInfo(value)}
        disabled={disabled}
        label={label}
        tone={tone}
        onOpen={() => setOpen(true)}
      />
      {mobile ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="bottom"
            showCloseButton={false}
            className="max-h-[88svh] gap-0 rounded-t-3xl text-sm"
          >
            <SheetClose asChild>
              <CloseButton />
            </SheetClose>
            <span
              aria-hidden
              className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-muted-foreground/30"
            />
            <SheetHeader className="px-4 pt-3 pr-14 pb-3 text-left">
              <SheetTitle className="font-heading text-xl">{TITLE}</SheetTitle>
              <SheetDescription className="text-sm">
                {DESCRIPTION}
              </SheetDescription>
            </SheetHeader>
            {catalog}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            showCloseButton={false}
            className="flex max-h-[min(44rem,85svh)] flex-col gap-0 p-0 text-sm sm:max-w-xl"
          >
            <DialogClose asChild>
              <CloseButton />
            </DialogClose>
            <DialogHeader className="p-5 pr-14 pb-3 text-left">
              <DialogTitle className="font-heading text-2xl">
                {TITLE}
              </DialogTitle>
              <DialogDescription className="text-sm">
                {DESCRIPTION}
              </DialogDescription>
            </DialogHeader>
            {catalog}
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
