import { describe, expect, it } from "vitest"

import { gameInfo, describePlayerCounts } from "@/lib/game/domain/catalog"
import { detectCall } from "@/lib/game/domain/truco/calls"
import {
  FIXED_MANILHAS,
  isManilha,
  sortByStrength,
} from "@/lib/game/domain/truco/cards"
import {
  describeNextStep,
  describeTurn,
  modeLabel,
} from "@/lib/game/domain/truco/guide"
import { buildTruco, NO_MOVES } from "@/lib/game/domain/truco/test-fixtures"
import type { TrucoState } from "@/lib/game/domain/truco/types"
import { isTrucoState, trucoWords } from "@/lib/game/domain/truco/variant"

const mineiro = (changes: Partial<TrucoState> = {}): TrucoState =>
  buildTruco({ kind: "truco-mineiro", vira: null, manilha: null, ...changes })

describe("TM-RN-03 manilhas fixas na mesa", () => {
  it("reconhece zap, copas, espadilha e pica-fumo", () => {
    expect(FIXED_MANILHAS.every((card) => isManilha(card, null))).toBe(true)
    expect(isManilha("4H", null)).toBe(false)
    expect(isManilha("7S", null)).toBe(false)
  })

  it("ordena a mão com as manilhas no topo", () => {
    expect(sortByStrength(["4C", "3H", "7D", "AH"], null)).toEqual([
      "AH",
      "3H",
      "7D",
      "4C",
    ])
  })
})

describe("TM-RF-08 mão de dez", () => {
  const deciding = mineiro({
    mode: "eleven",
    scores: [10, 4],
    elevenDeciderId: "eu",
    moves: { ...NO_MOVES, decideEleven: true },
  })

  it("nomeia a mão pelo placar do Mineiro", () => {
    expect(describeTurn(deciding, "eu")).toBe("Decida a mão de dez")
    expect(describeNextStep(deciding)).toMatch(/seu time chegou a 10 pontos/)
    expect(modeLabel(deciding)).toBe("Mão de dez")
  })

  it("anuncia a mão especial ao distribuir", () => {
    const next = mineiro({ ...deciding, handNumber: 2 })
    expect(detectCall(mineiro(), next)).toMatchObject({
      shout: "MÃO DE DEZ!",
      caption: "Um dos times chegou a 10 pontos",
    })
  })
})

describe("TM-RF-03 carta encoberta", () => {
  it("usa o nome do Mineiro sem mudar o Paulista", () => {
    expect(trucoWords("truco-mineiro").coverAction).toBe("Encobrir carta")
    expect(trucoWords("truco-paulista").coverAction).toBe("Esconder carta")
  })
})

describe("TM-RF-10 catálogo", () => {
  it("aceita 2, 4 ou 6 jogadores em times", () => {
    const info = gameInfo("truco-mineiro")
    expect(describePlayerCounts(info)).toBe("2, 4 ou 6 jogadores")
    expect(info.teamCount).toBe(2)
    expect(isTrucoState(mineiro())).toBe(true)
  })
})
