import type { RuleSection } from "@/components/game/table/how-to-play"

export const PACIENCIA_RULE_SECTIONS: readonly RuleSection[] = [
  {
    title: "Objetivo",
    text: "Levar as 52 cartas para as 4 fundações, uma por naipe, em ordem de A até K. Você joga contra o baralho, sem adversários.",
  },
  {
    title: "A mesa",
    text: "São 7 colunas com 1 a 7 cartas, só a última de cada uma aberta. As outras 24 cartas formam o monte, e o descarte começa vazio.",
  },
  {
    title: "Colunas",
    text: "Nas colunas a sequência desce e alterna as cores, como um 7 de paus sobre um 8 de copas. Dá para mover uma carta ou a sequência aberta inteira. Coluna vazia só recebe um K.",
  },
  {
    title: "Fundações",
    text: "Cada fundação sobe de A até K no mesmo naipe. Recebe a última carta de uma coluna ou a de cima do descarte, e o que entra não volta para a mesa.",
  },
  {
    title: "Monte e descarte",
    text: "Toque no monte para virar 1 carta. Só a de cima do descarte pode ser jogada. Com o monte vazio, toque de novo para reciclar o descarte, quantas vezes quiser.",
  },
  {
    title: "Como tocar",
    text: "Toque numa carta: se houver um destino só, ela vai direto. Se houver mais de um, os destinos acendem e você escolhe.",
  },
  {
    title: "Desfazer, dicas e fim",
    text: "Desfazer volta uma jogada por vez, até o começo, sem contar como movimento. A Dica mostra uma jogada possível. Se nada mais avançar a partida, o jogo avisa e você decide entre desfazer e desistir. Não há tempo limite.",
  },
]
