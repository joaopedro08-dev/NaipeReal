import { plural, rankOf, suitOf } from "@/lib/game/domain/cards"
import type {
  EspadasPlayer,
  EspadasState,
  HandSummary,
  TeamHandResult,
  TeamIndex,
  TrickPlay,
} from "@/lib/game/domain/espadas/types"
import type { Card, PlayerId, Suit } from "@/lib/game/domain/types"

export const TARGET_SCORE = 300
export const BAG_LIMIT = 10
export const MAX_BID = 13
export const TEAMS: readonly TeamIndex[] = [0, 1]
export const BIDS: readonly number[] = Array.from(
  { length: MAX_BID + 1 },
  (_, amount) => amount
)

const SUIT_NAMES: Readonly<Record<Suit, string>> = {
  C: "paus",
  D: "ouros",
  H: "copas",
  S: "espadas",
}

const RANK_POWER: Readonly<Record<string, number>> = {
  A: 14,
  K: 13,
  Q: 12,
  J: 11,
}

const power = (card: Card): number => {
  const rank = rankOf(card)
  return RANK_POWER[rank] ?? Number(rank)
}

export const suitName = (suit: Suit): string => SUIT_NAMES[suit]

export const nicknameOf = (game: EspadasState, playerId: PlayerId): string =>
  game.players.find((player) => player.id === playerId)?.nickname ?? "Alguém"

export const labelOf = (
  game: EspadasState,
  playerId: PlayerId,
  viewerId: PlayerId
): string => (playerId === viewerId ? "Você" : nicknameOf(game, playerId))

export const isMyTurn = (game: EspadasState): boolean =>
  game.moves.bid || game.moves.play.length > 0

export const seatsFromViewer = (
  game: EspadasState,
  viewerId: PlayerId
): readonly EspadasPlayer[] => {
  const index = game.players.findIndex((player) => player.id === viewerId)
  if (index < 0) return game.players
  return [...game.players.slice(index), ...game.players.slice(0, index)]
}

export const membersOf = (
  game: EspadasState,
  team: TeamIndex
): readonly EspadasPlayer[] =>
  game.players.filter((player) => player.team === team)

const listNames = (names: readonly string[]): string =>
  names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} e ${names.at(-1)}`

export const teamNames = (game: EspadasState, team: TeamIndex): string =>
  listNames(membersOf(game, team).map((player) => player.nickname))

export const sideLabel = (game: EspadasState, team: TeamIndex): string => {
  if (game.viewerTeam === null) return teamNames(game, team)
  return team === game.viewerTeam ? "Nós" : "Eles"
}

export const teamTricks = (game: EspadasState, team: TeamIndex): number =>
  membersOf(game, team).reduce((total, player) => total + player.tricks, 0)

export const hasContract = (game: EspadasState, team: TeamIndex): boolean =>
  membersOf(game, team).some((player) => player.bid !== null && player.bid > 0)

export const describeBid = (bid: number | null): string => {
  if (bid === null) return "ainda não deu lance"
  return bid === 0 ? "Zero" : plural(bid, "vaza", "vazas")
}

export const bidBadge = (bid: number | null): string => {
  if (bid === null) return "—"
  return bid === 0 ? "Zero" : String(bid)
}

export const trickWinnerOf = (
  trick: readonly TrickPlay[],
  ledSuit: Suit | null
): PlayerId | null => {
  const [first] = trick
  if (!first || ledSuit === null) return null
  const best = trick.reduce((top, play) => {
    const topTrump = suitOf(top.card) === "S"
    const playTrump = suitOf(play.card) === "S"
    if (topTrump !== playTrump) return playTrump ? play : top
    if (!topTrump && suitOf(play.card) !== ledSuit) return top
    if (!topTrump && suitOf(top.card) !== ledSuit) return play
    return power(play.card) > power(top.card) ? play : top
  }, first)
  return best.playerId
}

export const currentWinnerId = (game: EspadasState): PlayerId | null =>
  trickWinnerOf(game.trick, game.ledSuit)

export const describeTurn = (
  game: EspadasState,
  viewerId: PlayerId
): string => {
  if (game.endReason !== null) return "Partida encerrada"
  if (game.betweenHands) return "Resultado da mão"
  if (game.collecting) {
    const winner = currentWinnerId(game)
    return winner ? `${labelOf(game, winner, viewerId)} leva a vaza` : "Vaza"
  }
  return game.currentPlayerId === viewerId
    ? "Sua vez"
    : `Vez de ${nicknameOf(game, game.currentPlayerId)}`
}

export const explainBlockedCard = (
  game: EspadasState,
  card: Card
): string | null => {
  if (!isMyTurn(game) || game.moves.play.includes(card)) return null
  if (game.ledSuit !== null && suitOf(card) !== game.ledSuit) {
    return `Você tem ${suitName(game.ledSuit)} na mão: siga o naipe da vaza.`
  }
  if (game.ledSuit === null && suitOf(card) === "S" && !game.spadesBroken) {
    return "As espadas ainda não foram quebradas. Abra com outro naipe."
  }
  return "Essa carta não pode ser jogada agora."
}

export const describeNextStep = (
  game: EspadasState,
  viewerId: PlayerId
): string => {
  if (game.endReason !== null) return "A partida terminou."
  if (game.betweenHands) return "Veja o resultado da mão: a próxima já vem."
  if (game.collecting) return "Recolhendo a vaza."
  if (game.currentPlayerId !== viewerId || !isMyTurn(game)) {
    return `Aguarde a vez de ${nicknameOf(game, game.currentPlayerId)}.`
  }
  if (game.phase === "bidding") {
    return "Quantas vazas você faz? Escolha de 0 a 13. O 0 é o Zero: arrisca 100 pontos."
  }
  if (game.ledSuit !== null) {
    return `Jogue uma carta de ${suitName(game.ledSuit)}, ou corte com espadas se não tiver.`
  }
  return game.spadesBroken
    ? "Abra a vaza com a carta que quiser."
    : "Abra a vaza. Espadas só depois que alguém quebrá-las."
}

export const describeResult = (game: EspadasState): string => {
  if (game.winnerTeam === null) return "Partida encerrada"
  if (game.viewerTeam === null) {
    return `${teamNames(game, game.winnerTeam)} venceram`
  }
  return game.winnerTeam === game.viewerTeam
    ? "Vocês venceram!"
    : "A dupla adversária venceu"
}

export const explainEnd = (game: EspadasState): string => {
  if (game.endReason === "abandoned") {
    return "Um jogador saiu, e a partida terminou. Vence a dupla que ficou."
  }
  if (game.endReason === "idle") {
    return "A mesa ficou parada por três mãos seguidas. Vence a dupla com mais pontos."
  }
  return `A dupla vencedora chegou a ${Math.max(...game.scores)} pontos, acima da meta de ${TARGET_SCORE}.`
}

export const signed = (value: number): string =>
  value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : "0"

export interface ResultLine {
  readonly label: string
  readonly points: number
}

export const resultLines = (result: TeamHandResult): readonly ResultLine[] => {
  const lines: ResultLine[] = []
  if (result.contract > 0) {
    const met = result.contractTricks >= result.contract
    lines.push({
      label: met
        ? `Contrato de ${result.contract} cumprido com ${result.contractTricks}`
        : `Contrato de ${result.contract}, só ${result.contractTricks}`,
      points: result.contractPoints,
    })
  }
  result.nils.forEach((nil) =>
    lines.push({
      label: nil.made ? "Zero cumprido" : "Zero falhou",
      points: nil.made ? 100 : -100,
    })
  )
  if (result.bagPenalties > 0) {
    lines.push({
      label: `Penalidade de ${BAG_LIMIT} sacos`,
      points: -result.bagPenalties * 100,
    })
  }
  return lines
}

export const describeBags = (result: TeamHandResult): string | null =>
  result.newBags > 0
    ? `${plural(result.newBags, "saco novo", "sacos novos")}, ${result.bags} no total`
    : null

export const showsHandResult = (game: EspadasState): boolean =>
  game.lastHand !== null && game.lastHand.number === game.handNumber

export const handWinner = (summary: HandSummary): TeamIndex | null => {
  const [first, second] = summary.teams
  if (first.delta === second.delta) return null
  return first.delta > second.delta ? first.team : second.team
}
