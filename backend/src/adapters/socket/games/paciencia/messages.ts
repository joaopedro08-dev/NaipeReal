import { suitOf } from "../../../../domain/cards/card.js"
import type { Advice } from "../../../../domain/games/paciencia/analysis.js"
import type { PacienciaErrorCode } from "../../../../domain/games/paciencia/errors.js"
import type { Layout } from "../../../../domain/games/paciencia/model.js"
import { cardName, suitName } from "../../card-names.js"

export const PACIENCIA_ERRORS: Readonly<Record<PacienciaErrorCode, string>> = {
  PACIENCIA_PLAYER_COUNT: "A Paciência é para 1 jogador.",
  GAME_FINISHED: "A partida já terminou.",
  NOT_YOUR_TURN: "Não é a sua vez.",
  CARD_NOT_MOVABLE: "Só dá para mover carta aberta da coluna ou a de cima do descarte.",
  ALREADY_THERE: "A carta já está nessa coluna.",
  COLUMN_NEEDS_KING: "Coluna vazia só recebe um K ou uma sequência que comece num K.",
  COLUMN_SEQUENCE: "Na coluna, a carta precisa ser um número abaixo e de cor diferente.",
  FOUNDATION_ONE_CARD: "Para a fundação vai uma carta por vez: a última da coluna.",
  FOUNDATION_ORDER: "A fundação sobe de A a K, sempre no mesmo naipe.",
  STOCK_AND_WASTE_EMPTY: "O monte e o descarte estão vazios.",
  NOTHING_TO_UNDO: "Não há jogada para desfazer.",
  CANNOT_COMPLETE: "Para completar, abra todas as cartas e esvazie o monte.",
}

const columnTarget = (layout: Layout, index: number): string => {
  const target = layout.columns[index]?.up.at(-1)
  return target ? `sobre ${cardName(target)}` : "para a coluna vazia"
}

export const describePacienciaAdvice = (advice: Advice, layout: Layout): string => {
  if (advice.kind === "draw") return "Vire uma carta do monte: há jogada esperando ali."
  const card = cardName(advice.card)
  if (advice.to === "foundation") {
    return `Leve ${card} para a fundação de ${suitName(suitOf(advice.card))}.`
  }
  const where = columnTarget(layout, advice.to)
  switch (advice.reason) {
    case "reveal":
      return `Mova ${card} ${where} para virar uma carta fechada.`
    case "unblock":
      return `Mova ${card} ${where}: isso abre uma jogada em seguida.`
    default:
      return `Mova ${card} do descarte ${where}.`
  }
}
