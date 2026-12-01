import { describe, expect, it } from "vitest"

import { placesByScore, podiumStage, unitFor } from "@/lib/game/domain/podium"
import type { PodiumEntry } from "@/lib/game/domain/podium"

const entry = (id: string, place: number): PodiumEntry => ({
  id,
  name: id,
  score: 10 - place,
  place,
  winner: place === 1,
  mine: false,
  avatar: null,
  note: null,
})

describe("pódio da tela final", () => {
  it("dá a mesma posição a quem empata e pula a seguinte", () => {
    const places = placesByScore(
      [
        { id: "a", cards: 8 },
        { id: "b", cards: 12 },
        { id: "c", cards: 12 },
        { id: "d", cards: 3 },
      ],
      (player) => player.cards
    ).map(({ item, place }) => `${item.id}:${place}`)
    expect(places).toEqual(["b:1", "c:1", "a:3", "d:4"])
  })

  it("põe o primeiro no centro, o segundo à esquerda e o terceiro à direita", () => {
    const ranked = [
      entry("ouro", 1),
      entry("prata", 2),
      entry("bronze", 3),
      entry("quarto", 4),
    ]
    expect(podiumStage(ranked).map((item) => item.id)).toEqual([
      "prata",
      "ouro",
      "bronze",
    ])
    expect(podiumStage(ranked.slice(0, 1)).map((item) => item.id)).toEqual([
      "ouro",
    ])
    expect(podiumStage([])).toEqual([])
  })

  it("escreve a unidade no singular só para 1", () => {
    const unit = { one: "carta", many: "cartas" }
    expect(unitFor(1, unit)).toBe("carta")
    expect(unitFor(0, unit)).toBe("cartas")
    expect(unitFor(12, unit)).toBe("cartas")
  })
})
