import { describe, expect, it } from "vitest"

import {
  DISCARD_ANCHOR,
  describeMauMauMoves,
} from "@/lib/game/domain/mau-mau/flights"
import { buildMauMau } from "@/lib/game/domain/mau-mau/test-fixtures"
import type { MauMauPlayer } from "@/lib/game/domain/mau-mau/types"

const sized = (beto: number, caio: number): readonly MauMauPlayer[] => [
  { id: "eu", nickname: "Ana", handSize: 5, status: "playing" },
  { id: "beto", nickname: "Beto", handSize: beto, status: "playing" },
  { id: "caio", nickname: "Caio", handSize: caio, status: "playing" },
]

describe("describeMauMauMoves", () => {
  it("não move nada quando a mesa não mudou", () => {
    const game = buildMauMau()
    expect(describeMauMauMoves(game, game, "eu")).toEqual([])
  })

  it("leva a carta jogada por você da mão ao descarte", () => {
    const before = buildMauMau()
    const after = buildMauMau({
      hand: ["9S", "JC", "7D", "2H"],
      discardTop: "KH",
      players: [
        { id: "eu", nickname: "Ana", handSize: 4, status: "playing" },
        ...sized(5, 5).slice(1),
      ],
    })
    expect(describeMauMauMoves(before, after, "eu")).toEqual([
      { card: "KH", from: "hand", to: DISCARD_ANCHOR },
    ])
  })

  it("leva a carta do adversário que ficou com menos cartas", () => {
    const before = buildMauMau()
    const after = buildMauMau({ discardTop: "8H", players: sized(5, 4) })
    expect(describeMauMauMoves(before, after, "eu")).toEqual([
      { card: "8H", from: "player:caio", to: DISCARD_ANCHOR },
    ])
  })

  it("traz do monte cada carta que você comprou", () => {
    const before = buildMauMau()
    const after = buildMauMau({
      hand: [...before.hand, "AS", "3C"],
      players: [
        { id: "eu", nickname: "Ana", handSize: 7, status: "playing" },
        ...sized(5, 5).slice(1),
      ],
    })
    expect(describeMauMauMoves(before, after, "eu")).toEqual([
      { card: "AS", from: "deck", to: "hand" },
      { card: "3C", from: "deck", to: "hand" },
    ])
  })

  it("traz cartas viradas para o adversário que comprou", () => {
    const before = buildMauMau()
    const after = buildMauMau({ players: sized(7, 5) })
    expect(describeMauMauMoves(before, after, "eu")).toEqual([
      { card: null, from: "deck", to: "player:beto" },
      { card: null, from: "deck", to: "player:beto" },
    ])
  })

  it("limita os voos de uma compra grande", () => {
    const before = buildMauMau()
    const after = buildMauMau({ players: sized(20, 5) })
    expect(describeMauMauMoves(before, after, "eu")).toHaveLength(8)
  })
})
