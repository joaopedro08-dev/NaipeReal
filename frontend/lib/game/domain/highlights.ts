import { formatNet } from "@/lib/game/domain/blackjack/guide"
import type { BlackjackState } from "@/lib/game/domain/blackjack/types"
import type { EspadasState } from "@/lib/game/domain/espadas/types"
import type { MauMauState } from "@/lib/game/domain/mau-mau/types"
import type { CachetaState } from "@/lib/game/domain/cacheta/types"
import { HAND_NAMES } from "@/lib/game/domain/poker/guide"
import type { PokerState } from "@/lib/game/domain/poker/types"
import type { TresTrincasState } from "@/lib/game/domain/tres-trincas/types"
import type { TrucoState } from "@/lib/game/domain/truco/types"
import type { Comeback, GameState } from "@/lib/game/domain/types"

export interface Highlight {
  readonly label: string
  readonly value: string
}

export const MAX_HIGHLIGHTS = 3

const count = (value: number, one: string, many: string): string =>
  `${value.toLocaleString("pt-BR")} ${value === 1 ? one : many}`

const present = (items: readonly (Highlight | null)[]): readonly Highlight[] =>
  items
    .filter((item): item is Highlight => item !== null)
    .slice(0, MAX_HIGHLIGHTS)

const biggestBy = <T>(
  items: readonly T[],
  scoreOf: (item: T) => number
): { readonly top: T; readonly margin: number } | null => {
  const ranked = [...items].sort((a, b) => scoreOf(b) - scoreOf(a))
  const [top, next] = ranked
  if (!top) return null
  return { top, margin: next ? scoreOf(top) - scoreOf(next) : 0 }
}

const comebackHighlight = (comeback: Comeback | null): Highlight | null =>
  comeback && {
    label: "Maior virada",
    value: `Quem venceu chegou a ficar ${count(comeback.deficit, "ponto", "pontos")} atrás`,
  }

export const roubaMonteHighlights = (game: GameState): readonly Highlight[] => {
  const best = biggestBy(game.players, (player) => player.pileSize)
  if (!best || best.top.pileSize === 0) return []
  const { biggestSteal } = game
  return present([
    biggestSteal && {
      label: "Maior roubo",
      value: `${biggestSteal.thief} levou ${count(biggestSteal.count, "carta", "cartas")} de ${biggestSteal.target}`,
    },
    {
      label: "Maior monte",
      value: `${best.top.nickname}, com ${count(best.top.pileSize, "carta", "cartas")}`,
    },
    best.margin > 0
      ? {
          label: "Vantagem sobre o segundo",
          value: count(best.margin, "carta", "cartas"),
        }
      : null,
  ])
}

export const trucoHighlights = (game: TrucoState): readonly Highlight[] => {
  const [first, second] = game.scores
  return present([
    comebackHighlight(game.comeback),
    { label: "Mãos jogadas", value: String(game.handNumber) },
    first === second
      ? null
      : {
          label: "Diferença no placar",
          value: count(Math.abs(first - second), "ponto", "pontos"),
        },
    game.lastHand && game.lastHand.points > 0
      ? {
          label: "Valor da última mão",
          value: count(game.lastHand.points, "ponto", "pontos"),
        }
      : null,
  ])
}

export const tresTrincasHighlights = (
  game: TresTrincasState
): readonly Highlight[] => {
  const best = biggestBy(game.players, (player) => player.sets.length)
  return present([
    { label: "Jogadas na mesa", value: String(game.turnNumber) },
    best && best.top.sets.length > 0
      ? {
          label: "Mais trincas baixadas",
          value: `${best.top.nickname}, com ${best.top.sets.length}`,
        }
      : null,
    game.discardSize > 0
      ? {
          label: "Cartas no descarte",
          value: String(game.discardSize),
        }
      : null,
  ])
}

export const cachetaHighlights = (game: CachetaState): readonly Highlight[] => {
  const best = biggestBy(game.players, (player) => player.points)
  return present([
    { label: "Rodadas jogadas", value: String(game.round) },
    game.eliminations.length > 0
      ? {
          label: "Jogadores eliminados",
          value: String(game.eliminations.length),
        }
      : null,
    best
      ? {
          label: "Maior pontuação final",
          value: `${best.top.nickname}, com ${count(best.top.points, "ponto", "pontos")}`,
        }
      : null,
  ])
}

export const pokerHighlights = (game: PokerState): readonly Highlight[] => {
  const pot =
    game.lastHand?.pots.reduce((sum, item) => sum + item.amount, 0) ?? 0
  const { bestHand } = game
  return present([
    bestHand && {
      label: "Melhor mão da partida",
      value: `${bestHand.nickname}, com ${HAND_NAMES[bestHand.category]}`,
    },
    { label: "Mãos jogadas", value: String(game.handNumber) },
    pot > 0
      ? {
          label: "Pote da última mão",
          value: count(pot, "ficha", "fichas"),
        }
      : null,
  ])
}

export const blackjackHighlights = (
  game: BlackjackState
): readonly Highlight[] => {
  const gains = new Map<string, number>()
  game.lastRound?.hands.forEach((hand) =>
    gains.set(
      hand.playerId,
      (gains.get(hand.playerId) ?? 0) + hand.net + (hand.insuranceNet ?? 0)
    )
  )
  const [bestId, bestNet] =
    [...gains.entries()].sort((a, b) => b[1] - a[1])[0] ?? []
  const winner = game.players.find((seat) => seat.id === bestId)
  return present([
    { label: "Rodadas jogadas", value: `${game.round} de ${game.rounds}` },
    winner && bestNet !== undefined && bestNet > 0
      ? {
          label: "Maior ganho na última rodada",
          value: `${winner.nickname}, ${formatNet(bestNet)} fichas`,
        }
      : null,
    game.lastRound?.dealerBust
      ? { label: "Última rodada", value: "A banca estourou" }
      : null,
  ])
}

export const espadasHighlights = (game: EspadasState): readonly Highlight[] => {
  const [first, second] = game.scores
  const bags = game.bags[0] + game.bags[1]
  return present([
    comebackHighlight(game.comeback),
    { label: "Mãos jogadas", value: String(game.handNumber) },
    first === second
      ? null
      : {
          label: "Diferença no placar",
          value: count(Math.abs(first - second), "ponto", "pontos"),
        },
    bags > 0
      ? { label: "Sacos guardados", value: count(bags, "saco", "sacos") }
      : null,
  ])
}

export const mauMauHighlights = (game: MauMauState): readonly Highlight[] => {
  const winner = game.players.find((player) => player.id === game.winnerId)
  const biggest = biggestBy(game.players, (player) => player.handSize)
  return present([
    { label: "Cartas no monte no fim", value: String(game.stockSize) },
    winner && game.endReason === "emptied"
      ? { label: "Esvaziou a mão primeiro", value: winner.nickname }
      : null,
    biggest && biggest.top.handSize > 0
      ? {
          label: "Mão mais cheia no fim",
          value: `${biggest.top.nickname}, com ${count(biggest.top.handSize, "carta", "cartas")}`,
        }
      : null,
  ])
}
