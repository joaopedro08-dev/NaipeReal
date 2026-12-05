import { describe, expect, it } from "vitest"

import { describePlayerCounts, gameInfo } from "@/lib/game/domain/catalog"
import {
  cardLabel,
  decideTap,
  destinationLabel,
  elapsedSeconds,
  explainOutcome,
  formatElapsed,
  foundationTop,
  stockLabel,
} from "@/lib/game/domain/paciencia/guide"
import { buildPaciencia } from "@/lib/game/domain/paciencia/test-fixtures"

const columns = [
  { hidden: 2, cards: ["8H", "7C"] as const },
  { hidden: 0, cards: ["9S"] as const },
  { hidden: 0, cards: [] },
]

describe("PA-RF-03 toque numa carta", () => {
  const game = buildPaciencia({
    columns,
    targets: { "8H": [1], "7C": ["foundation", 1] },
  })

  it("manda direto quando só há um destino", () => {
    expect(decideTap(game, "8H")).toEqual({ kind: "move", to: 1 })
  })

  it("deixa escolher quando há mais de um", () => {
    expect(decideTap(game, "7C")).toEqual({ kind: "choose" })
  })

  it("explica quando não há destino", () => {
    expect(decideTap(game, "9S")).toEqual({
      kind: "blocked",
      message: "9 de espadas não tem para onde ir agora.",
    })
  })
})

describe("PA-RF-12 destinos anunciados", () => {
  const game = buildPaciencia({ columns })

  it("nomeia a carta com a sequência que vai junto", () => {
    expect(cardLabel(game, "8H")).toBe("8 de copas, com mais 1 carta em cima")
  })

  it("descreve cada destino", () => {
    expect(destinationLabel(game, "foundation", "C")).toBe(
      "Levar para a fundação de paus"
    )
    expect(destinationLabel(game, 1, "C")).toBe(
      "Mover para a coluna 2, sobre 9 de espadas"
    )
    expect(destinationLabel(game, 2, "C")).toBe("Mover para a coluna 3, vazia")
  })
})

describe("PA-RF-04 monte", () => {
  it("diz quando o toque vira ou recicla", () => {
    expect(stockLabel(buildPaciencia())).toBe(
      "Virar uma carta do monte, 24 cartas"
    )
    expect(
      stockLabel(buildPaciencia({ stockCount: 0, wasteCount: 3 }))
    ).toMatch(/Reciclar/)
    expect(stockLabel(buildPaciencia({ stockCount: 0 }))).toBe("Monte vazio")
  })
})

describe("PA-RF-09 e PA-RF-06 tempo e movimentos", () => {
  it("conta o tempo corrido e para no fim", () => {
    expect(elapsedSeconds(1_000, null, 66_000)).toBe(65)
    expect(elapsedSeconds(1_000, 31_000, 999_000)).toBe(30)
    expect(elapsedSeconds(5_000, null, 1_000)).toBe(0)
    expect(formatElapsed(65)).toBe("1:05")
    expect(formatElapsed(3_725)).toBe("1:02:05")
  })

  it("resume a vitória com movimentos e tempo", () => {
    const won = buildPaciencia({ outcome: "won", moveCount: 120 })
    expect(explainOutcome(won, "4:10")).toBe(
      "As 52 cartas chegaram às fundações com 120 movimentos em 4:10."
    )
  })

  it("mostra a carta de cima de cada fundação", () => {
    expect(foundationTop("S", 0)).toBeNull()
    expect(foundationTop("S", 13)).toBe("KS")
  })
})

describe("PA-RN-01 e PA-RN-14 catálogo", () => {
  it("é de 1 jogador e sem tempo por jogada", () => {
    const info = gameInfo("paciencia")
    expect(describePlayerCounts(info)).toBe("1 jogador")
    expect(info.turnSeconds).toBeNull()
  })
})
