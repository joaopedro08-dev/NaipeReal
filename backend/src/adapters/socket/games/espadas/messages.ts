import type { EspadasErrorCode } from "../../../../domain/games/espadas/errors.js"
import type { EspadasAdvice, EspadasSuggestion } from "../../../../domain/games/espadas/hints.js"
import type {
  EspadasEvent,
  EspadasGame,
  PlayerId,
  TeamIndex,
} from "../../../../domain/games/espadas/model.js"
import { teamMembers } from "../../../../domain/games/espadas/model.js"
import { cardName, listNames } from "../../card-names.js"

export const ESPADAS_ERRORS: Readonly<Record<EspadasErrorCode, string>> = {
  ESPADAS_PLAYER_COUNT: "O Espadas precisa de 2, 4 ou 6 jogadores, em 2 times.",
  INVALID_TEAMS: "Os times precisam ter o mesmo número de jogadores.",
  GAME_FINISHED: "A partida já terminou.",
  NOT_YOUR_TURN: "Não é a sua vez.",
  TABLE_MOVING: "A mesa está andando: espere as cartas e o resultado da mão.",
  WRONG_PHASE: "Essa jogada não vale nesta fase da mão: primeiro os lances, depois as cartas.",
  BID_OUT_OF_RANGE: "O lance vai de 0 ao número de vazas da mão.",
  CARD_NOT_IN_HAND: "Essa carta não está na sua mão.",
  MUST_FOLLOW_SUIT: "Você tem carta do naipe da vaza: jogue uma delas.",
  SPADES_NOT_BROKEN: "As espadas ainda não foram quebradas: abra a vaza com outro naipe.",
}

type Names = (id: PlayerId) => string
type TeamNames = (team: TeamIndex) => string

export interface EspadasNames {
  readonly player: Names
  readonly team: TeamNames
  readonly solo: (team: TeamIndex) => boolean
}

export const namesOf = (game: EspadasGame): EspadasNames => ({
  player: (id) => game.nicknames[id] ?? "Jogador",
  team: (team) =>
    listNames(teamMembers(game, team).map((player) => game.nicknames[player.id] ?? "Jogador")),
  solo: (team) => teamMembers(game, team).length === 1,
})

const agree = (names: EspadasNames, team: TeamIndex, one: string, many: string): string =>
  names.solo(team) ? one : many

const count = (value: number, one: string, many: string): string =>
  value === 1 ? `1 ${one}` : `${value} ${many}`

const signed = (points: number): string =>
  points > 0 ? `+${points}` : `${points}`.replace("-", "−")

type EventSentences = {
  readonly [Type in EspadasEvent["type"]]: (
    event: Extract<EspadasEvent, { readonly type: Type }>,
    names: EspadasNames
  ) => string
}

const EVENT_SENTENCES: EventSentences = {
  handDealt: (event, names) =>
    `Mão ${event.number}: ${names.player(event.dealerId)} distribuiu as cartas`,
  bid: (event, names) =>
    event.amount === 0
      ? `${names.player(event.playerId)} deu Zero`
      : `${names.player(event.playerId)} deu lance de ${count(event.amount, "vaza", "vazas")}`,
  played: (event, names) => `${names.player(event.playerId)} jogou ${cardName(event.card)}`,
  spadesBroken: (event, names) => `${names.player(event.playerId)} quebrou as espadas`,
  trickWon: (event, names) => `${names.player(event.playerId)} ganhou a ${event.number}ª vaza`,
  contractResult: (event, names) =>
    event.tricks >= event.contract
      ? `${names.team(event.team)} ${agree(names, event.team, "cumpriu", "cumpriram")} o contrato de ${event.contract} com ${count(event.tricks, "vaza", "vazas")} (${signed(event.points)})`
      : `${names.team(event.team)} não ${agree(names, event.team, "cumpriu", "cumpriram")} o contrato de ${event.contract} e ${agree(names, event.team, "fez", "fizeram")} ${count(event.tricks, "vaza", "vazas")} (${signed(event.points)})`,
  nilResult: (event, names) =>
    event.made
      ? `${names.player(event.playerId)} cumpriu o Zero (+100)`
      : `${names.player(event.playerId)} falhou no Zero (−100)`,
  bagsAdded: (event, names) =>
    `${names.team(event.team)} ${agree(names, event.team, "ganhou", "ganharam")} ${count(event.count, "saco", "sacos")} e ${agree(names, event.team, "soma", "somam")} ${event.total}`,
  bagPenalty: (event, names) =>
    `${names.team(event.team)} ${agree(names, event.team, "chegou", "chegaram")} a 10 sacos e ${agree(names, event.team, "perdeu", "perderam")} ${event.count * 100} pontos`,
  timedOut: (event, names) => `O tempo de ${names.player(event.playerId)} acabou`,
  playerLeft: (event, names) => `${names.player(event.playerId)} saiu da partida`,
  tableIdle: (event) =>
    `A mesa ficou parada por ${count(event.hands, "mão", "mãos")} seguidas e a partida terminou pelo placar`,
  matchWon: (event, names) =>
    `${names.team(event.team)} ${agree(names, event.team, "venceu", "venceram")} a partida`,
}

export const describeEspadasEvent = (event: EspadasEvent, names: EspadasNames): string =>
  (EVENT_SENTENCES[event.type] as (event: EspadasEvent, names: EspadasNames) => string)(
    event,
    names
  )

export const describeEspadasHistory = (game: EspadasGame, limit: number): readonly string[] => {
  const names = namesOf(game)
  return game.events
    .slice(-limit)
    .map((event) => describeEspadasEvent(event, names))
    .reverse()
}

const ADVICE_SENTENCES: Readonly<
  Record<EspadasAdvice, (card: string, amount: number | null) => string>
> = {
  bid: (_card, amount) =>
    `Dê lance de ${count(amount ?? 1, "vaza", "vazas")}: é o que a sua mão costuma fazer, contando espadas altas e ases.`,
  bidNil: () => "Dê Zero: sua mão é baixa e dificilmente ganha vazas.",
  leadStrong: (card) => `Abra com ${card}: carta alta fora de espadas costuma ganhar a vaza.`,
  leadLow: (card) => `Abra com ${card}: guarde as cartas altas para quando precisar.`,
  partnerWinning: (card) => `Seu time está ganhando a vaza: jogue ${card}, a mais baixa.`,
  beatCheapest: (card) => `Jogue ${card}: é a carta mais barata que ganha a vaza.`,
  cannotBeat: (card) => `Nenhuma carta sua ganha a vaza: descarte ${card}, a mais baixa.`,
  duckForNil: (card) => `Seu Zero está em jogo: jogue ${card} para não ganhar a vaza.`,
}

export const describeEspadasSuggestion = ({ advice, card, amount }: EspadasSuggestion): string =>
  ADVICE_SENTENCES[advice](card ? cardName(card) : "", amount)
