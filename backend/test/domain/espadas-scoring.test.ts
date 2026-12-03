import { describe, expect, it } from "vitest"
import { scoreTeam, winnerOf } from "../../src/domain/games/espadas/scoring.js"
import type { EspadasPlayer } from "../../src/domain/games/espadas/model.js"

const member = (id: string, bid: number, tricks: number): EspadasPlayer => ({
  id,
  team: 0,
  hand: [],
  bid,
  tricks,
})

const pair = (first: readonly [number, number], second: readonly [number, number]) => [
  member("a", first[0], first[1]),
  member("b", second[0], second[1]),
]

describe("ES-RN-10 contrato (AC-06, AC-07)", () => {
  it("contrato 7 com 9 vazas dá 72 pontos e 2 sacos", () => {
    const result = scoreTeam(0, pair([3, 4], [4, 5]), 0, 0)
    expect(result.contract).toBe(7)
    expect(result.contractPoints).toBe(72)
    expect(result.newBags).toBe(2)
    expect(result.delta).toBe(72)
    expect(result.bags).toBe(2)
  })

  it("contrato 7 com 6 vazas perde 70 pontos e não ganha sacos", () => {
    const result = scoreTeam(0, pair([3, 2], [4, 4]), 100, 3)
    expect(result.delta).toBe(-70)
    expect(result.score).toBe(30)
    expect(result.bags).toBe(3)
  })

  it("contrato cumprido na conta exata não gera saco", () => {
    const result = scoreTeam(0, pair([3, 3], [4, 4]), 0, 0)
    expect(result.delta).toBe(70)
    expect(result.newBags).toBe(0)
  })

  it("contrato acima de 13 é permitido e pontua pela regra normal (EB-11)", () => {
    const result = scoreTeam(0, pair([7, 6], [8, 6]), 0, 0)
    expect(result.contract).toBe(15)
    expect(result.contractPoints).toBe(-150)
  })
})

describe("ES-RN-11 Zero (AC-08, EB-06, EB-07)", () => {
  it("Zero cumprido soma 100", () => {
    const result = scoreTeam(0, pair([0, 0], [4, 4]), 0, 0)
    expect(result.nilPoints).toBe(100)
    expect(result.delta).toBe(140)
    expect(result.nils).toEqual([{ playerId: "a", made: true }])
  })

  it("Zero falho com 2 vazas tira 100, vira 2 sacos e não ajuda o contrato do parceiro", () => {
    const result = scoreTeam(0, pair([0, 2], [4, 3]), 0, 0)
    expect(result.nilPoints).toBe(-100)
    expect(result.contractTricks).toBe(3)
    expect(result.contractPoints).toBe(-40)
    expect(result.newBags).toBe(2)
    expect(result.bags).toBe(2)
    expect(result.delta).toBe(-140)
  })

  it("Zero falho não rende ponto extra por vaza (D-19)", () => {
    const result = scoreTeam(0, pair([0, 3], [4, 4]), 0, 0)
    expect(result.delta).toBe(-100 + 40)
    expect(result.newBags).toBe(3)
  })

  it("Zero cumprido e contrato do parceiro falho: +100 e −10 por vaza (EB-06)", () => {
    const result = scoreTeam(0, pair([0, 0], [5, 4]), 0, 0)
    expect(result.delta).toBe(100 - 50)
  })

  it("dois Zeros pontuam de forma independente e sem contrato (EB-05)", () => {
    const result = scoreTeam(0, pair([0, 0], [0, 2]), 0, 0)
    expect(result.contract).toBe(0)
    expect(result.contractPoints).toBe(0)
    expect(result.nilPoints).toBe(0)
    expect(result.newBags).toBe(2)
  })
})

describe("ES-RN-13 sacos (AC-09, EB-08, EB-09)", () => {
  it("9 sacos mais 3 novos dá 100 de penalidade e 2 sacos", () => {
    const result = scoreTeam(0, pair([3, 4], [3, 5]), 0, 9)
    expect(result.newBags).toBe(3)
    expect(result.bagPenalties).toBe(1)
    expect(result.bags).toBe(2)
    expect(result.delta).toBe(60 + 3 - 100)
  })

  it("8 sacos mais 3 novos deixa 1 saco", () => {
    const result = scoreTeam(0, pair([3, 4], [3, 5]), 0, 8)
    expect(result.bags).toBe(1)
    expect(result.bagPenalties).toBe(1)
  })

  it("chegar a exatamente 10 sacos zera o saco", () => {
    const result = scoreTeam(0, pair([3, 3], [3, 4]), 0, 9)
    expect(result.bags).toBe(0)
    expect(result.bagPenalties).toBe(1)
  })

  it("a penalidade se repete quando uma mão gera mais de 10 sacos", () => {
    const result = scoreTeam(0, pair([0, 7], [2, 6]), 0, 9)
    expect(result.newBags).toBe(11)
    expect(result.bagPenalties).toBe(2)
    expect(result.bags).toBe(0)
  })
})

describe("ES-RN-14 fim da partida (EB-10)", () => {
  it("ninguém na meta segue o jogo", () => {
    expect(winnerOf([299, 120])).toBeNull()
  })

  it("quem chega a 300 vence", () => {
    expect(winnerOf([300, 120])).toBe(0)
    expect(winnerOf([120, 340])).toBe(1)
  })

  it("as duas acima de 300 decidem pela maior pontuação", () => {
    expect(winnerOf([320, 310])).toBe(0)
    expect(winnerOf([305, 360])).toBe(1)
  })

  it("empate acima de 300 pede mais uma mão", () => {
    expect(winnerOf([310, 310])).toBeNull()
  })

  it("pontuação negativa não encerra a partida", () => {
    expect(winnerOf([-250, -300])).toBeNull()
  })
})
