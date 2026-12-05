"use client"

import { useState } from "react"
import { Check, ChevronsUpDown, Clock, Search, Users, X } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useIsMobile } from "@/hooks/use-mobile"
import {
  describePlayerCounts,
  describeTurnTime,
  gameInfo,
  GAMES,
} from "@/lib/game/domain/catalog"
import type { GameInfo } from "@/lib/game/domain/catalog"
import {
  EMPTY_FILTER,
  filterGames,
  isFilterActive,
  playerCountOptions,
  sortByRecent,
} from "@/lib/game/domain/game-filter"
import type { GameFilter } from "@/lib/game/domain/game-filter"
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
  played,
  onSelect,
}: {
  game: GameInfo
  checked: boolean
  fits: boolean
  played: boolean
  onSelect: (gameId: GameId) => void
}) {
  return (
    <RadioGroupPrimitive.Item
      value={game.id}
      onClick={() => onSelect(game.id)}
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
            {describeTurnTime(game)}
          </Badge>
          <Badge variant="outline" className="h-6 text-xs">
            {game.mode}
          </Badge>
          {played && (
            <Badge variant="outline" className="h-6 text-xs">
              Jogado nesta sala
            </Badge>
          )}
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

const COUNT_OPTIONS = playerCountOptions(GAMES)

function GameFilterBar({
  filter,
  onChange,
}: {
  filter: GameFilter
  onChange: (filter: GameFilter) => void
}) {
  return (
    <div className="flex flex-col gap-2 px-4 pb-3">
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={filter.query}
          onChange={(event) =>
            onChange({ ...filter, query: event.target.value })
          }
          aria-label="Buscar jogo pelo nome"
          placeholder="Buscar jogo pelo nome"
          autoComplete="off"
          className="h-11 pl-9 text-base md:text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <span id="filtro-jogadores" className="text-xs text-muted-foreground">
          Número de jogadores
        </span>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={1}
          aria-labelledby="filtro-jogadores"
          value={filter.players === null ? "" : String(filter.players)}
          onValueChange={(next) =>
            onChange({ ...filter, players: next === "" ? null : Number(next) })
          }
          className="flex-wrap"
        >
          {COUNT_OPTIONS.map((count) => (
            <ToggleGroupItem
              key={count}
              value={String(count)}
              aria-label={count === 1 ? "1 jogador" : `${count} jogadores`}
              className="size-11 min-w-11 text-base"
            >
              {count}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  )
}

function GameCatalog({
  value,
  playerCount,
  recentGames,
  onSelect,
}: {
  value: GameId
  playerCount: number | null
  recentGames: readonly GameId[]
  onSelect: (gameId: GameId) => void
}) {
  const [filter, setFilter] = useState<GameFilter>(EMPTY_FILTER)
  const fitsTable = (game: GameInfo) =>
    playerCount === null || game.playerCounts.includes(playerCount)
  const visible = filterGames(sortByRecent(GAMES, recentGames), filter)
  const fitting = visible.filter(fitsTable)
  const waiting = visible.filter((game) => !fitsTable(game))
  const people = playerCount === 1 ? "1 jogador" : `${playerCount} jogadores`

  return (
    <>
      <GameFilterBar filter={filter} onChange={setFilter} />
      <p role="status" className="sr-only">
        {visible.length === 1
          ? "1 jogo encontrado"
          : `${visible.length} jogos encontrados`}
      </p>
      <RadioGroupPrimitive.Root
        aria-label="Jogos disponíveis"
        value={value}
        className="flex min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain px-4 pb-4"
      >
        {visible.length === 0 && (
          <p className="px-1 py-4 text-center text-muted-foreground">
            Nenhum jogo encontrado
            {isFilterActive(filter) ? " com esse filtro" : ""}.
          </p>
        )}
        {playerCount !== null && waiting.length > 0 && fitting.length > 0 && (
          <GroupTitle>Dá para jogar agora, com {people}</GroupTitle>
        )}
        {fitting.map((game) => (
          <GameOption
            key={game.id}
            game={game}
            checked={game.id === value}
            fits
            played={recentGames.includes(game.id)}
            onSelect={onSelect}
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
                played={recentGames.includes(game.id)}
                onSelect={onSelect}
              />
            ))}
          </>
        )}
      </RadioGroupPrimitive.Root>
    </>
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
          {describePlayerCounts(game)}, {describeTurnTime(game).toLowerCase()}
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
  recentGames = [],
  label = "Jogo da sala",
  tone = "panel",
}: {
  value: GameId
  onChange: (gameId: GameId) => void
  disabled?: boolean
  playerCount?: number | null
  recentGames?: readonly GameId[]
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
    <GameCatalog
      value={value}
      playerCount={playerCount}
      recentGames={recentGames}
      onSelect={select}
    />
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
