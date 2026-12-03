import { describe, expect, it } from "vitest"

import {
  bidBadge,
  describeBags,
  describeBid,
  describeNextStep,
  describeResult,
  describeTurn,
  explainBlockedCard,
  explainEnd,
  handWinner,
  isMyTurn,
  resultLines,
  seatsFromViewer,
  showsHandResult,
  sideLabel,
  signed,
  teamTricks,
  trickWinnerOf,
} from "@/lib/game/domain/espadas/guide"
import { buildEspadas } from "@/lib/game/domain/espadas/test-fixtures"
import type {
  HandSummary,
  TeamHandResult,
} from "@/lib/game/domain/espadas/types"

const result = (changes: Partial<TeamHandResult> = {}): TeamHandResult => ({
  team: 0,
  contract: 5,
  contractTricks: 6,
  nils: [],
  nilPoints: 0,
  contractPoints: 51,
  newBags: 1,
  bagPenalties: 0,
  delta: 51,
  score: 91,
  bags: 4,
  ...changes,
})

describe("ES-RF-08 lances de 0 a 13 com o Zero destacado", () => {
  it("nomeia o Zero e conta as vazas dos outros lances", () => {
    expect(bidBadge(0)).toBe("Zero")
    expect(bidBadge(7)).toBe("7")
    expect(bidBadge(null)).toBe("—")
    expect(describeBid(0)).toBe("Zero")
    expect(describeBid(1)).toBe("1 vaza")
    expect(describeBid(5)).toBe("5 vazas")
    expect(describeBid(null)).toBe("ainda não deu lance")
  })

  it("explica o lance na fase de lances", () => {
    const game = buildEspadas({
      phase: "bidding",
      moves: { bid: true, play: [] },
    })
    expect(describeNextStep(game, "eu")).toContain("0 é o Zero")
    expect(describeTurn(game, "eu")).toBe("Sua vez")
  })

  it("só considera minha a vez quando o servidor libera lance ou carta", () => {
    expect(isMyTurn(buildEspadas())).toBe(true)
    expect(isMyTurn(buildEspadas({ moves: { bid: false, play: [] } }))).toBe(
      false
    )
  })
})

describe("ES-RF-09 cartas recusadas mostram o motivo", () => {
  const following = buildEspadas({
    ledSuit: "H",
    trick: [{ playerId: "dora", card: "4H" }],
    moves: { bid: false, play: ["9H", "5H", "2H"] },
  })

  it("manda seguir o naipe quando há carta do naipe puxado", () => {
    expect(explainBlockedCard(following, "KC")).toBe(
      "Você tem copas na mão: siga o naipe da vaza."
    )
  })

  it("avisa que as espadas ainda não foram quebradas ao abrir", () => {
    const leading = buildEspadas({
      moves: { bid: false, play: ["9H", "5H", "QD"] },
    })
    expect(explainBlockedCard(leading, "AS")).toBe(
      "As espadas ainda não foram quebradas. Abra com outro naipe."
    )
  })

  it("não explica carta jogável nem fora da vez", () => {
    expect(explainBlockedCard(following, "9H")).toBeNull()
    expect(
      explainBlockedCard(
        buildEspadas({ moves: { bid: false, play: [] } }),
        "KC"
      )
    ).toBeNull()
  })
})

describe("ES-RN-09 vencedor da vaza para destacar a carta", () => {
  it("a maior espada vence, mesmo contra carta alta do naipe puxado", () => {
    expect(
      trickWinnerOf(
        [
          { playerId: "a", card: "AH" },
          { playerId: "b", card: "2S" },
          { playerId: "c", card: "KH" },
          { playerId: "d", card: "3S" },
        ],
        "H"
      )
    ).toBe("d")
  })

  it("sem espadas, vence a maior carta do naipe puxado", () => {
    expect(
      trickWinnerOf(
        [
          { playerId: "a", card: "9H" },
          { playerId: "b", card: "AC" },
          { playerId: "c", card: "10H" },
          { playerId: "d", card: "KD" },
        ],
        "H"
      )
    ).toBe("c")
  })

  it("sem cartas na vaza não há vencedor", () => {
    expect(trickWinnerOf([], null)).toBeNull()
  })
})

describe("ES-RF-12 resultado da mão", () => {
  const summary = (
    first: TeamHandResult,
    second: TeamHandResult
  ): HandSummary => ({
    number: 2,
    teams: [first, second],
    players: [],
  })

  it("lista contrato, Zero e penalidade com os pontos de cada um", () => {
    expect(resultLines(result())).toEqual([
      { label: "Contrato de 5 cumprido com 6", points: 51 },
    ])
    expect(
      resultLines(
        result({
          contract: 4,
          contractTricks: 2,
          contractPoints: -40,
          nils: [
            { playerId: "eu", made: true },
            { playerId: "caio", made: false },
          ],
          bagPenalties: 1,
        })
      )
    ).toEqual([
      { label: "Contrato de 4, só 2", points: -40 },
      { label: "Zero cumprido", points: 100 },
      { label: "Zero falhou", points: -100 },
      { label: "Penalidade de 10 sacos", points: -100 },
    ])
  })

  it("conta os sacos novos e o total", () => {
    expect(describeBags(result())).toBe("1 saco novo, 4 no total")
    expect(describeBags(result({ newBags: 0 }))).toBeNull()
  })

  it("mostra o resultado só enquanto a mão fechada é a atual", () => {
    const lastHand = summary(result(), result({ team: 1 }))
    expect(showsHandResult(buildEspadas({ lastHand, handNumber: 2 }))).toBe(
      true
    )
    expect(showsHandResult(buildEspadas({ lastHand, handNumber: 3 }))).toBe(
      false
    )
    expect(showsHandResult(buildEspadas())).toBe(false)
  })

  it("aponta a dupla que mais pontuou na mão", () => {
    expect(
      handWinner(
        summary(result({ delta: 51 }), result({ team: 1, delta: -20 }))
      )
    ).toBe(0)
    expect(
      handWinner(summary(result({ delta: 10 }), result({ team: 1, delta: 10 })))
    ).toBeNull()
    expect(signed(51)).toBe("+51")
    expect(signed(-40)).toBe("−40")
    expect(signed(0)).toBe("0")
  })
})

describe("ES-RF-13 fim da partida", () => {
  it("diz quem venceu pela visão do jogador", () => {
    const won = buildEspadas({
      winnerTeam: 0,
      endReason: "score",
      scores: [310, 120],
    })
    expect(describeResult(won)).toBe("Vocês venceram!")
    expect(describeResult({ ...won, winnerTeam: 1 })).toBe(
      "A dupla adversária venceu"
    )
    expect(explainEnd(won)).toContain("310")
  })

  it("explica o abandono", () => {
    expect(
      explainEnd(buildEspadas({ endReason: "abandoned", winnerTeam: 1 }))
    ).toContain("saiu")
  })

  it("explica a mesa parada", () => {
    expect(
      explainEnd(
        buildEspadas({ endReason: "idle", winnerTeam: 0, scores: [-40, -90] })
      )
    ).toContain("parada")
  })
})

describe("duplas e lugares", () => {
  it("começa a lista de lugares por quem está vendo", () => {
    const seats = seatsFromViewer(buildEspadas(), "beto")
    expect(seats.map((player) => player.id)).toEqual([
      "beto",
      "caio",
      "dora",
      "eu",
    ])
  })

  it("chama a própria dupla de Nós e a outra de Eles", () => {
    const game = buildEspadas()
    expect(sideLabel(game, 0)).toBe("Nós")
    expect(sideLabel(game, 1)).toBe("Eles")
    expect(sideLabel({ ...game, viewerTeam: null }, 1)).toBe("Beto e Dora")
  })

  it("soma as vazas dos dois parceiros", () => {
    expect(teamTricks(buildEspadas(), 0)).toBe(1)
    expect(teamTricks(buildEspadas(), 1)).toBe(2)
  })
})
