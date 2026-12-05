import type { EspadasState } from "@/lib/game/domain/espadas/types"

export type SideKind = "solo" | "pair" | "trio"

export interface SideWords {
  readonly won: string
  readonly lost: (opponents: string) => string
  readonly stayed: string
  readonly leader: string
  readonly reached: string
  readonly leaveNotice: string
  readonly contractNote: string
  readonly winnerLabel: string
}

export const SIDE_WORDS: Readonly<Record<SideKind, SideWords>> = {
  solo: {
    won: "Você venceu!",
    lost: (opponents) => `${opponents} venceu`,
    stayed: "Vence quem ficou.",
    leader: "Vence quem tiver mais pontos.",
    reached: "Quem venceu chegou a",
    leaveNotice:
      "Se você sair agora, a partida termina e o seu adversário vence.",
    contractNote: "Cada um cumpre o próprio lance.",
    winnerLabel: "Vencedor",
  },
  pair: {
    won: "Vocês venceram!",
    lost: () => "A dupla adversária venceu",
    stayed: "Vence a dupla que ficou.",
    leader: "Vence a dupla com mais pontos.",
    reached: "A dupla vencedora chegou a",
    leaveNotice:
      "Se você sair agora, a partida termina e a dupla adversária vence.",
    contractNote: "O contrato da dupla soma os lances dos dois parceiros.",
    winnerLabel: "Dupla vencedora",
  },
  trio: {
    won: "Vocês venceram!",
    lost: () => "O trio adversário venceu",
    stayed: "Vence o trio que ficou.",
    leader: "Vence o trio com mais pontos.",
    reached: "O trio vencedor chegou a",
    leaveNotice:
      "Se você sair agora, a partida termina e o trio adversário vence.",
    contractNote: "O contrato do trio soma os lances dos três jogadores.",
    winnerLabel: "Trio vencedor",
  },
}

const KIND_BY_TABLE: Readonly<Record<number, SideKind>> = {
  2: "solo",
  4: "pair",
  6: "trio",
}

export const sideKind = (game: EspadasState): SideKind =>
  KIND_BY_TABLE[game.players.length] ?? "pair"

export const sideWords = (game: EspadasState): SideWords =>
  SIDE_WORDS[sideKind(game)]
