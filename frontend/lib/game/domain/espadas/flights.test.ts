import { describe, expect, it } from "vitest"

import {
  describeEspadasMoves,
  dealsNewHand,
  trickAnchor,
} from "@/lib/game/domain/espadas/flights"
import { buildEspadas } from "@/lib/game/domain/espadas/test-fixtures"
import { HAND_ANCHOR, playerAnchor } from "@/lib/game/domain/table-changes"

describe("ES-RF-18 movimento das cartas na mesa", () => {
  it("leva a carta da minha mão ao meu lugar na vaza", () => {
    const previous = buildEspadas()
    const next = buildEspadas({
      hand: previous.hand.filter((card) => card !== "9H"),
      trick: [{ playerId: "eu", card: "9H" }],
      ledSuit: "H",
    })
    expect(describeEspadasMoves(previous, next, "eu")).toEqual([
      { card: "9H", from: HAND_ANCHOR, to: trickAnchor("eu") },
    ])
  })

  it("leva a carta de outro jogador do lugar dele ao lugar na vaza", () => {
    const previous = buildEspadas({
      trick: [{ playerId: "eu", card: "9H" }],
      ledSuit: "H",
    })
    const next = buildEspadas({
      trick: [
        { playerId: "eu", card: "9H" },
        { playerId: "beto", card: "JH" },
      ],
      ledSuit: "H",
    })
    expect(describeEspadasMoves(previous, next, "eu")).toEqual([
      { card: "JH", from: playerAnchor("beto"), to: trickAnchor("beto") },
    ])
  })

  it("recolhe as quatro cartas para quem ganhou a vaza", () => {
    const trick = [
      { playerId: "eu", card: "9H" },
      { playerId: "beto", card: "JH" },
      { playerId: "caio", card: "2H" },
      { playerId: "dora", card: "KH" },
    ] as const
    const previous = buildEspadas({ trick, ledSuit: "H", collecting: true })
    const next = buildEspadas({
      trick: [],
      lastTrick: { number: 3, winnerId: "dora", plays: trick },
    })
    const moves = describeEspadasMoves(previous, next, "eu")
    expect(moves).toHaveLength(4)
    expect(moves.every((move) => move.to === playerAnchor("dora"))).toBe(true)
    expect(moves[0]).toEqual({
      card: "9H",
      from: trickAnchor("eu"),
      to: playerAnchor("dora"),
    })
  })

  it("não inventa movimento quando nada mudou", () => {
    const game = buildEspadas()
    expect(describeEspadasMoves(game, game, "eu")).toEqual([])
  })

  it("reconhece uma mão nova", () => {
    expect(dealsNewHand(buildEspadas(), buildEspadas({ handNumber: 3 }))).toBe(
      true
    )
    expect(dealsNewHand(buildEspadas(), buildEspadas())).toBe(false)
  })
})
