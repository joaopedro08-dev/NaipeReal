import { cardName, plural } from "@/lib/game/domain/cards"
import type {
  Destination,
  PacienciaState,
} from "@/lib/game/domain/paciencia/types"
import { RANKS } from "@/lib/game/domain/types"
import type { Card, Suit } from "@/lib/game/domain/types"

export const FOUNDATION_SUITS: readonly Suit[] = ["S", "H", "C", "D"]
export const DECK_TOTAL = 52

export const SUIT_LABELS: Readonly<Record<Suit, string>> = {
  C: "paus",
  D: "ouros",
  H: "copas",
  S: "espadas",
}

export const foundationTop = (suit: Suit, count: number): Card | null => {
  const rank = RANKS[count - 1]
  return rank ? `${rank}${suit}` : null
}

export const cardsOnFoundations = (game: PacienciaState): number =>
  Object.values(game.foundations).reduce((total, count) => total + count, 0)

export const elapsedSeconds = (
  startsAt: number | null,
  endedAt: number | null,
  now: number
): number =>
  startsAt === null
    ? 0
    : Math.max(0, Math.floor(((endedAt ?? now) - startsAt) / 1000))

export const formatElapsed = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = String(seconds % 60).padStart(2, "0")
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}`
    : `${minutes}:${rest}`
}

export const describeMoves = (count: number): string =>
  plural(count, "movimento", "movimentos")

export const targetsOf = (
  game: PacienciaState,
  card: Card | null
): readonly Destination[] => (card ? (game.targets[card] ?? []) : [])

export type TapDecision =
  | { readonly kind: "move"; readonly to: Destination }
  | { readonly kind: "choose" }
  | { readonly kind: "blocked"; readonly message: string }

export const decideTap = (game: PacienciaState, card: Card): TapDecision => {
  const targets = targetsOf(game, card)
  const [only] = targets
  if (only === undefined) {
    return {
      kind: "blocked",
      message: `${cardName(card)} não tem para onde ir agora.`,
    }
  }
  return targets.length === 1 ? { kind: "move", to: only } : { kind: "choose" }
}

export const sequenceFrom = (
  game: PacienciaState,
  card: Card | null
): readonly Card[] => {
  if (!card) return []
  if (card === game.wasteTop) return [card]
  const column = game.columns.find((candidate) =>
    candidate.cards.includes(card)
  )
  return column ? column.cards.slice(column.cards.indexOf(card)) : []
}

export const cardLabel = (game: PacienciaState, card: Card): string => {
  const below = sequenceFrom(game, card).length - 1
  return below > 0
    ? `${cardName(card)}, com mais ${plural(below, "carta", "cartas")} em cima`
    : cardName(card)
}

export const columnLabel = (game: PacienciaState, index: number): string => {
  const column = game.columns[index]
  const name = `Coluna ${index + 1}`
  if (!column || column.cards.length === 0) return `${name}, vazia`
  const open = plural(column.cards.length, "aberta", "abertas")
  return column.hidden === 0
    ? `${name}: ${open}`
    : `${name}: ${plural(column.hidden, "fechada", "fechadas")} e ${open}`
}

export const foundationLabel = (suit: Suit, count: number): string => {
  const top = foundationTop(suit, count)
  const name = `Fundação de ${SUIT_LABELS[suit]}`
  return top ? `${name}, até ${cardName(top)}` : `${name}, vazia`
}

export const stockLabel = (game: PacienciaState): string => {
  if (game.stockCount > 0) {
    return `Virar uma carta do monte, ${plural(game.stockCount, "carta", "cartas")}`
  }
  return game.wasteCount > 0
    ? "Reciclar o descarte para formar um novo monte"
    : "Monte vazio"
}

export const destinationLabel = (
  game: PacienciaState,
  to: Destination,
  suit: Suit
): string => {
  if (to === "foundation")
    return `Levar para a fundação de ${SUIT_LABELS[suit]}`
  const target = game.columns[to]?.cards.at(-1)
  return target
    ? `Mover para a coluna ${to + 1}, sobre ${cardName(target)}`
    : `Mover para a coluna ${to + 1}, vazia`
}

export const describeOutcome = (game: PacienciaState): string => {
  if (game.outcome === "won") return "Você venceu!"
  return game.outcome === "gaveUp" ? "Partida encerrada" : "Partida descartada"
}

export const explainOutcome = (game: PacienciaState, time: string): string => {
  const moves = describeMoves(game.moveCount)
  if (game.outcome === "won") {
    return `As 52 cartas chegaram às fundações com ${moves} em ${time}.`
  }
  return `Você parou com ${plural(cardsOnFoundations(game), "carta", "cartas")} nas fundações, depois de ${moves}.`
}
