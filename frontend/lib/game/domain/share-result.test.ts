import { describe, expect, it } from "vitest"

import type { PodiumEntry } from "@/lib/game/domain/podium"
import { buildShareText } from "@/lib/game/domain/share-result"

const entry = (name: string, score: number, place: number): PodiumEntry => ({
  id: name,
  name,
  score,
  place,
  winner: place === 1,
  mine: false,
  avatar: null,
  note: null,
})

const UNIT = { one: "ponto", many: "pontos" } as const

describe("texto para compartilhar", () => {
  it("lista a classificação em ordem, com a unidade no singular e no plural", () => {
    const text = buildShareText(
      "Truco Paulista",
      [entry("Beto", 1, 2), entry("Ana", 12, 1)],
      UNIT
    )
    expect(text).toBe(
      "Resultado de Truco Paulista no Naipe Real\n1º Ana: 12 pontos\n2º Beto: 1 ponto"
    )
  })

  it("usa o resumo quando não há classificação", () => {
    expect(buildShareText("Paciência", [], UNIT, "Parei com 2 cartas.")).toBe(
      "Resultado de Paciência no Naipe Real\nParei com 2 cartas."
    )
  })

  it("repete o lugar quando há empate e separa os milhares", () => {
    const text = buildShareText(
      "Poker Texas Hold'em",
      [entry("Ana", 1500, 1), entry("Beto", 1500, 1)],
      { one: "ficha", many: "fichas" }
    )
    expect(text.split("\n").slice(1)).toEqual([
      "1º Ana: 1.500 fichas",
      "1º Beto: 1.500 fichas",
    ])
  })
})
