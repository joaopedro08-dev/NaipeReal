import { describe, expect, it } from "vitest"

import { buildBlackjack } from "@/lib/game/domain/blackjack/test-fixtures"
import { buildCacheta } from "@/lib/game/domain/cacheta/test-fixtures"
import { buildEspadas } from "@/lib/game/domain/espadas/test-fixtures"
import {
  blackjackHighlights,
  cachetaHighlights,
  espadasHighlights,
  mauMauHighlights,
  MAX_HIGHLIGHTS,
  pokerHighlights,
  roubaMonteHighlights,
  tresTrincasHighlights,
  trucoHighlights,
} from "@/lib/game/domain/highlights"
import { buildMauMau } from "@/lib/game/domain/mau-mau/test-fixtures"
import { buildPoker } from "@/lib/game/domain/poker/test-fixtures"
import { buildGame, buildPlayer } from "@/lib/game/domain/test-fixtures"
import { buildTrincas } from "@/lib/game/domain/tres-trincas/test-fixtures"
import { buildTruco } from "@/lib/game/domain/truco/test-fixtures"

describe("destaques da partida", () => {
  it("Rouba Monte mostra o maior monte e a vantagem", () => {
    const game = buildGame({
      players: [
        buildPlayer("eu", { pileSize: 12 }),
        buildPlayer("ana", { pileSize: 1 }),
      ],
    })
    expect(roubaMonteHighlights(game)).toEqual([
      { label: "Maior monte", value: "EU, com 12 cartas" },
      { label: "Vantagem sobre o segundo", value: "11 cartas" },
    ])
  })

  it("Rouba Monte sem montes não inventa destaque", () => {
    expect(roubaMonteHighlights(buildGame())).toEqual([])
  })

  it("Truco mostra mãos, diferença e valor da última mão", () => {
    const game = buildTruco({
      scores: [12, 9],
      handNumber: 7,
      lastHand: {
        number: 7,
        winnerTeam: 0,
        points: 6,
        ending: "rounds",
        table: [],
        rounds: [],
        runner: null,
      },
    })
    expect(trucoHighlights(game)).toEqual([
      { label: "Mãos jogadas", value: "7" },
      { label: "Diferença no placar", value: "3 pontos" },
      { label: "Valor da última mão", value: "6 pontos" },
    ])
  })

  it("Três Trincas destaca quem baixou mais trincas", () => {
    const game = buildTrincas({
      turnNumber: 18,
      players: [
        {
          id: "eu",
          nickname: "Ana",
          handSize: 1,
          sets: [
            ["9C", "9D", "9H"],
            ["KC", "KD", "KH"],
            ["3C", "3D", "3H"],
          ],
        },
        { id: "beto", nickname: "Beto", handSize: 4, sets: [] },
      ],
    })
    expect(tresTrincasHighlights(game)).toEqual([
      { label: "Jogadas na mesa", value: "18" },
      { label: "Mais trincas baixadas", value: "Ana, com 3" },
    ])
  })

  it("Cacheta mostra rodadas, eliminados e maior pontuação", () => {
    const game = buildCacheta({ round: 4, eliminations: ["beto"] })
    expect(cachetaHighlights(game)).toEqual([
      { label: "Rodadas jogadas", value: "4" },
      { label: "Jogadores eliminados", value: "1" },
      { label: "Maior pontuação final", value: "Ana, com 10 pontos" },
    ])
  })

  it("Poker mostra a melhor mão da partida, as mãos jogadas e o pote", () => {
    const game = buildPoker({
      handNumber: 9,
      bestHand: {
        nickname: "Ana",
        handNumber: 3,
        category: "fullHouse",
        cards: [],
      },
      lastHand: {
        number: 9,
        board: [],
        showdown: true,
        shown: [
          { playerId: "eu", hole: [], category: "pair", cards: [] },
          { playerId: "beto", hole: [], category: "flush", cards: [] },
        ],
        pots: [
          {
            amount: 400,
            eligibleIds: ["eu", "beto"],
            winnerIds: ["beto"],
            category: "flush",
          },
        ],
        winnings: { beto: 400 },
        eliminatedIds: [],
      },
    })
    expect(pokerHighlights(game)).toEqual([
      { label: "Melhor mão da partida", value: "Ana, com full house" },
      { label: "Mãos jogadas", value: "9" },
      { label: "Pote da última mão", value: "400 fichas" },
    ])
  })

  it("Blackjack mostra rodadas e o maior ganho da última", () => {
    const game = buildBlackjack({
      round: 5,
      rounds: 5,
      lastRound: {
        round: 5,
        dealerTotal: 24,
        dealerBlackjack: false,
        dealerBust: true,
        hands: [
          {
            playerId: "eu",
            handIndex: 0,
            outcome: "win",
            bet: 100,
            net: 100,
            fromSplit: false,
          },
        ],
      },
    })
    expect(blackjackHighlights(game)).toEqual([
      { label: "Rodadas jogadas", value: "5 de 5" },
      { label: "Maior ganho na última rodada", value: "Ana, +100 fichas" },
      { label: "Última rodada", value: "A banca estourou" },
    ])
  })

  it("Mau-Mau mostra quem esvaziou a mão e quem ficou com mais cartas", () => {
    const game = buildMauMau({
      winnerId: "eu",
      endReason: "emptied",
      stockSize: 12,
      players: [
        { id: "eu", nickname: "Ana", handSize: 0, status: "playing" },
        { id: "beto", nickname: "Beto", handSize: 6, status: "playing" },
      ],
    })
    expect(mauMauHighlights(game)).toEqual([
      { label: "Cartas no monte no fim", value: "12" },
      { label: "Esvaziou a mão primeiro", value: "Ana" },
      { label: "Mão mais cheia no fim", value: "Beto, com 6 cartas" },
    ])
  })

  it("Rouba Monte começa pelo maior roubo da partida", () => {
    const game = buildGame({
      players: [
        buildPlayer("eu", { pileSize: 12 }),
        buildPlayer("ana", { pileSize: 1 }),
      ],
      biggestSteal: { thief: "Ana", target: "Beto", count: 7 },
    })
    expect(roubaMonteHighlights(game)[0]).toEqual({
      label: "Maior roubo",
      value: "Ana levou 7 cartas de Beto",
    })
  })

  it("Truco e Espadas começam pela virada de quem venceu", () => {
    const comeback = { team: 0 as const, deficit: 1 }
    const expected = {
      label: "Maior virada",
      value: "Quem venceu chegou a ficar 1 ponto atrás",
    }
    expect(trucoHighlights(buildTruco({ comeback }))[0]).toEqual(expected)
    expect(espadasHighlights(buildEspadas({ comeback }))[0]).toEqual(expected)
  })

  it("nunca passa do limite de destaques", () => {
    expect(
      trucoHighlights(buildTruco({ scores: [12, 0] })).length
    ).toBeLessThanOrEqual(MAX_HIGHLIGHTS)
  })
})
