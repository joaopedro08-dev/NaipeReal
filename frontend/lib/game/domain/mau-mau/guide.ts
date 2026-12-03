import { rankOf, suitOf } from "@/lib/game/domain/cards"
import type { MauMauPlayer, MauMauState } from "@/lib/game/domain/mau-mau/types"
import type { Card, PlayerId, Suit } from "@/lib/game/domain/types"

export const MAU_HAND_SIZE_FOR_CALL = 2

export const SUIT_CHOICES: readonly Suit[] = ["S", "H", "C", "D"]

const SUIT_TITLES: Readonly<Record<Suit, string>> = {
  C: "paus",
  D: "ouros",
  H: "copas",
  S: "espadas",
}

export const suitTitle = (suit: Suit): string => SUIT_TITLES[suit]

export const nicknameOf = (game: MauMauState, playerId: PlayerId): string =>
  game.players.find((player) => player.id === playerId)?.nickname ?? "Alguém"

export const labelOf = (
  game: MauMauState,
  playerId: PlayerId,
  viewerId: PlayerId
): string => (playerId === viewerId ? "Você" : nicknameOf(game, playerId))

export const needsSuit = (card: Card, handSize: number): boolean =>
  rankOf(card) === "J" && handSize > 1

export const canCallMau = (game: MauMauState): boolean =>
  game.hand.length === MAU_HAND_SIZE_FOR_CALL && game.moves.play.length > 0

export const describePenalty = (penalty: number): string | null =>
  penalty > 0 ? `+${penalty}` : null

export const describeTurn = (game: MauMauState, viewerId: PlayerId): string =>
  game.currentPlayerId === viewerId
    ? "Sua vez"
    : `Vez de ${nicknameOf(game, game.currentPlayerId)}`

export const describeSkip = (
  game: MauMauState,
  viewerId: PlayerId
): string | null => {
  if (game.skippedId === null) return null
  return game.skippedId === viewerId
    ? "Você perdeu a vez por causa do 8."
    : `${nicknameOf(game, game.skippedId)} perdeu a vez por causa do 8.`
}

export const describeNextStep = (
  game: MauMauState,
  viewerId: PlayerId
): string => {
  if (game.endReason !== null) return "A partida terminou."
  const viewer = game.players.find((player) => player.id === viewerId)
  if (viewer?.status === "left") return "Você saiu da partida."
  if (game.currentPlayerId !== viewerId) {
    return `Aguarde a vez de ${nicknameOf(game, game.currentPlayerId)}.`
  }
  if (game.moves.pass) {
    return "A carta que você comprou serve: jogue-a ou fique com ela e passe a vez."
  }
  if (game.penalty > 0) {
    return game.moves.play.length > 0
      ? `Jogue um 7 para passar a penalidade, ou compre ${game.penalty} cartas.`
      : `Sem 7 na mão: compre ${game.penalty} cartas.`
  }
  if (game.moves.draw) return "Nenhuma carta serve: compre uma do monte."
  return `Jogue uma carta de ${suitTitle(game.suit)} ou do mesmo valor do descarte.`
}

export const describeResult = (
  game: MauMauState,
  viewerId: PlayerId
): string => {
  if (game.winnerId === null) return "Empate"
  return game.winnerId === viewerId
    ? "Você venceu!"
    : `${nicknameOf(game, game.winnerId)} venceu`
}

export const explainEnd = (game: MauMauState): string => {
  if (game.endReason === "abandoned") {
    return "Os outros jogadores saíram, e a partida terminou."
  }
  if (game.endReason === "deadlock") {
    return game.winnerId === null
      ? "Ninguém conseguiu comprar nem jogar, e dois jogadores ficaram com o mesmo número de cartas."
      : "Ninguém conseguiu comprar nem jogar, então venceu quem tinha menos cartas."
  }
  return "Esvaziou a mão primeiro."
}

export const standingsOf = (game: MauMauState): readonly MauMauPlayer[] =>
  [...game.players].sort((first, second) => {
    if (first.id === game.winnerId) return -1
    if (second.id === game.winnerId) return 1
    if ((first.status === "left") !== (second.status === "left")) {
      return first.status === "left" ? 1 : -1
    }
    return first.handSize - second.handSize
  })

export const describeHand = (player: MauMauPlayer): string => {
  if (player.status === "left") return "saiu"
  return player.handSize === 1 ? "1 carta: Mau!" : `${player.handSize} cartas`
}

export type ImpactTone = "attack" | "skip" | "again" | "wild"

export interface CardImpact {
  readonly label: string
  readonly tone: ImpactTone
}

const IMPACTS: Readonly<Record<string, CardImpact>> = {
  "7": { label: "Ataque!", tone: "attack" },
  "8": { label: "Pulou!", tone: "skip" },
  A: { label: "De novo!", tone: "again" },
  J: { label: "Coringa!", tone: "wild" },
}

export const impactOf = (card: Card): CardImpact | null =>
  IMPACTS[rankOf(card)] ?? null

export const suitOfTop = (game: MauMauState): Suit => suitOf(game.discardTop)

export const suitWasChosen = (game: MauMauState): boolean =>
  rankOf(game.discardTop) === "J" || suitOfTop(game) !== game.suit
