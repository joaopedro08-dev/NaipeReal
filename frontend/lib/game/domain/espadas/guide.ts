import { plural, rankOf, suitOf } from "@/lib/game/domain/cards"
import { sideKind, sideWords } from "@/lib/game/domain/espadas/sides"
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
export const TEAMS: readonly TeamIndex[] = [0, 1]

export const bidChoices = (game: EspadasState): readonly number[] =>
  Array.from({ length: game.tricksPerHand + 1 }, (_, amount) => amount)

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
  const solo = sideKind(game) === "solo"
  if (team === game.viewerTeam) return solo ? "Você" : "Nós"
  return solo ? teamNames(game, team) : "Eles"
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

export const seatScore = (bid: number | null, tricks: number): string => {
  if (bid === null) return "Sem lance"
  return bid === 0 ? `Zero, fez ${tricks}` : `Vazas ${tricks} de ${bid}`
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
    return `Quantas vazas você faz? Escolha de 0 a ${game.tricksPerHand}. O 0 é o Zero: arrisca 100 pontos.`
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
  const names = teamNames(game, game.winnerTeam)
  const verb = sideKind(game) === "solo" ? "venceu" : "venceram"
  if (game.viewerTeam === null) return `${names} ${verb}`
  const words = sideWords(game)
  return game.winnerTeam === game.viewerTeam ? words.won : words.lost(names)
}

export const explainEnd = (game: EspadasState): string => {
  const words = sideWords(game)
  if (game.endReason === "abandoned") {
    return `Um jogador saiu, e a partida terminou. ${words.stayed}`
  }
  if (game.endReason === "idle") {
    return `A mesa ficou parada por três mãos seguidas. ${words.leader}`
  }
  return `${words.reached} ${Math.max(...game.scores)} pontos, acima da meta de ${TARGET_SCORE}.`
}

const joinBids = (bids: readonly number[]): string =>
  listNames(bids.map((bid) => (bid === 0 ? "Zero" : String(bid))))

export const describeContractPreview = (
  game: EspadasState,
  viewerId: PlayerId,
  amount: number
): string => {
  const zero = "Zero: faça 0 vazas e ganhe 100 pontos. Com 1 vaza, perde 100."
  const own = plural(amount, "vaza", "vazas")
  const kind = sideKind(game)
  if (kind === "solo") return amount === 0 ? zero : `Você pede ${own}.`
  const partners = game.players.filter(
    (player) => player.team === game.viewerTeam && player.id !== viewerId
  )
  const bids = partners.flatMap((player) =>
    player.bid === null ? [] : [player.bid]
  )
  const missing = partners.length - bids.length
  if (bids.length === 0) {
    if (amount === 0) return zero
    const waiting =
      partners.length === 1
        ? "Seu parceiro ainda não deu lance."
        : "Seus parceiros ainda não deram lance."
    return `${waiting} Você pede ${own}.`
  }
  const total = bids.reduce((sum, bid) => sum + bid, amount)
  const side = kind === "pair" ? "da dupla" : "do trio"
  if (total === 0) {
    return kind === "pair"
      ? "Os dois no Zero: a dupla fica sem contrato."
      : "Todos no Zero até aqui: ainda sem contrato."
  }
  const said =
    partners.length === 1
      ? bids[0] === 0
        ? "parceiro no Zero"
        : `parceiro pediu ${bids[0]}`
      : `parceiros: ${joinBids(bids)}`
  const pending = missing > 0 ? ", falta 1 lance" : ""
  return `Contrato ${side}: ${total} (${said}${pending}).`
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
