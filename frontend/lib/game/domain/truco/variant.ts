import type { TrucoKind, TrucoState } from "@/lib/game/domain/truco/types"
import type { RoomState } from "@/lib/game/domain/types"

export interface TrucoWords {
  readonly decisionHand: string
  readonly decisionTitle: string
  readonly decisionReached: string
  readonly decisionCaption: string
  readonly ironCaption: string
  readonly covered: string
  readonly coverAction: string
  readonly coverPrompt: string
  readonly coverHelp: string
}

const WORDS: Readonly<Record<TrucoKind, TrucoWords>> = {
  "truco-paulista": {
    decisionHand: "mão de onze",
    decisionTitle: "Mão de onze",
    decisionReached: "tem 11 pontos",
    decisionCaption: "Um dos times está a 1 ponto da vitória",
    ironCaption: "Os dois times estão a 1 ponto: ninguém vê as próprias cartas",
    covered: "escondida",
    coverAction: "Esconder carta",
    coverPrompt: "Carta escondida: toque na carta que vai virada para baixo.",
    coverHelp:
      "A carta escondida vale menos que todas as outras. Disponível a partir da segunda rodada, na sua vez.",
  },
  "truco-mineiro": {
    decisionHand: "mão de dez",
    decisionTitle: "Mão de dez",
    decisionReached: "chegou a 10 pontos",
    decisionCaption: "Um dos times chegou a 10 pontos",
    ironCaption: "Os dois times chegaram a 10: ninguém vê as próprias cartas",
    covered: "encoberta",
    coverAction: "Encobrir carta",
    coverPrompt: "Carta encoberta: toque na carta que vai virada para baixo.",
    coverHelp:
      "A carta encoberta perde para qualquer carta aberta. Disponível a partir da segunda rodada, na sua vez.",
  },
}

export const trucoWords = (kind: TrucoKind): TrucoWords => WORDS[kind]

export const isTrucoState = (
  game: NonNullable<RoomState["game"]>
): game is TrucoState => game.kind in WORDS
