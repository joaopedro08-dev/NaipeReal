import type { MauMauErrorCode } from "../../../../domain/games/mau-mau/errors.js"
import type { MauMauSuggestion } from "../../../../domain/games/mau-mau/hints.js"
import type { MauMauEvent, MauMauGame, PlayerId } from "../../../../domain/games/mau-mau/model.js"
import { cardCount, cardName, suitName } from "../../card-names.js"

export const MAU_MAU_ERRORS: Readonly<Record<MauMauErrorCode, string>> = {
  MAU_MAU_PLAYER_COUNT: "O Mau-Mau precisa de 2 a 5 jogadores.",
  GAME_FINISHED: "A partida já terminou.",
  NOT_YOUR_TURN: "Não é a sua vez.",
  CARD_NOT_IN_HAND: "Essa carta não está na sua mão.",
  CARD_NOT_PLAYABLE:
    "Essa carta não vale agora: use o mesmo naipe ou valor do descarte, ou um 7 se houver penalidade.",
  SUIT_REQUIRED: "Escolha o naipe antes de jogar o Valete.",
  SUIT_NOT_ALLOWED: "Só o Valete pede a escolha de um naipe.",
  ACE_AS_LAST_CARD: "O Ás não pode ser a sua última carta.",
  HAS_PLAYABLE_CARD: "Você tem carta para jogar: só compre quando nenhuma servir.",
  NOTHING_TO_PASS: "Só dá para passar depois de comprar uma carta que serve.",
}

type Names = (id: PlayerId) => string

const returnedLabel = (count: number): string =>
  `${cardCount(count)} ${count === 1 ? "voltou" : "voltaram"}`

type TurnEvent = Extract<
  MauMauEvent,
  { type: "dealt" | "played" | "drew" | "passed" | "skipped" | "chose" | "paidPenalty" }
>

const describeTurnEvent = (event: TurnEvent, nameOf: Names): string => {
  switch (event.type) {
    case "dealt":
      return `O descarte começa com ${cardName(event.top)}`
    case "played":
      return `${nameOf(event.playerId)} jogou ${cardName(event.card)}`
    case "drew":
      return `${nameOf(event.playerId)} comprou ${cardCount(event.count)}`
    case "passed":
      return `${nameOf(event.playerId)} passou a vez`
    case "skipped":
      return `${nameOf(event.playerId)} perdeu a vez`
    case "chose":
      return `${nameOf(event.playerId)} escolheu ${suitName(event.suit)}`
    case "paidPenalty":
      return `${nameOf(event.playerId)} comprou ${cardCount(event.count)} de penalidade`
  }
}

const describeTableEvent = (event: Exclude<MauMauEvent, TurnEvent>, nameOf: Names): string => {
  switch (event.type) {
    case "calledMau":
      return `${nameOf(event.playerId)} disse "Mau"`
    case "forgotMau":
      return `${nameOf(event.playerId)} esqueceu o "Mau" e comprou ${cardCount(event.count)}`
    case "restocked":
      return `O descarte foi embaralhado e virou o monte de compra (${cardCount(event.count)})`
    case "timedOut":
      return `O tempo de ${nameOf(event.playerId)} acabou`
    case "playerLeft":
      return `${nameOf(event.playerId)} saiu da partida e ${returnedLabel(event.returnedCount)} ao monte`
    case "won":
      return `${nameOf(event.playerId)} venceu a partida`
    case "deadlock":
      return event.winnerId
        ? `Ninguém tem como comprar nem jogar: ${nameOf(event.winnerId)} venceu com menos cartas`
        : "Ninguém tem como comprar nem jogar: a partida terminou empatada"
  }
}

export const describeMauMauEvent = (event: MauMauEvent, nameOf: Names): string => {
  switch (event.type) {
    case "dealt":
    case "played":
    case "drew":
    case "passed":
    case "skipped":
    case "chose":
    case "paidPenalty":
      return describeTurnEvent(event, nameOf)
    default:
      return describeTableEvent(event, nameOf)
  }
}

export const describeMauMauHistory = (game: MauMauGame, limit: number): readonly string[] => {
  const nameOf: Names = (id) => game.nicknames[id] ?? "Jogador"
  return game.events
    .slice(-limit)
    .map((event) => describeMauMauEvent(event, nameOf))
    .reverse()
}

export const describeMauMauSuggestion = ({ advice, card, suit }: MauMauSuggestion): string => {
  const name = card ? cardName(card) : ""
  switch (advice) {
    case "answerSeven":
      return `Responda com ${name}: a penalidade sobe e passa para o próximo.`
    case "payPenalty":
      return "Compre a penalidade: você não tem um 7 para responder."
    case "playJack":
      return suit
        ? `Jogue ${name} e escolha ${suitName(suit)}: é o naipe que mais aparece na sua mão.`
        : `Jogue ${name} e escolha o naipe que quiser.`
    case "attack":
      return `Jogue ${name}: o próximo está com poucas cartas e sente o efeito.`
    case "play":
      return `Jogue ${name}: combina com o descarte e poupa as suas cartas coringa.`
    case "draw":
      return "Compre uma carta: nenhuma da sua mão combina com o descarte."
  }
}
