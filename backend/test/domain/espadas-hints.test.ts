import { describe, expect, it } from "vitest"
import {
  computeEspadasHints,
  estimateTricks,
  suggestBid,
} from "../../src/domain/games/espadas/hints.js"
import { toEspadasView } from "../../src/domain/games/espadas/player-view.js"
import { buildEspadas } from "../support/espadas-builder.js"

const hintsFor = (game: ReturnType<typeof buildEspadas>, viewerId: string) =>
  computeEspadasHints(toEspadasView(game, viewerId))

describe("ES-RF-10 sugestão de lance só com a própria mão", () => {
  it("conta espadas altas, espadas longas e ases e reis fora de espadas", () => {
    expect(estimateTricks(["AS", "KS", "QS", "2S", "3S", "AH", "KD", "5D", "2C"])).toBe(6)
  })

  it("sugere Zero quando a mão é baixa e segura", () => {
    expect(suggestBid(["2S", "3H", "4H", "5D", "6D", "7C", "8C", "9C", "10H"])).toBe(0)
  })

  it("sugere 1 quando não há vazas óbvias mas o Zero é arriscado", () => {
    expect(suggestBid(["2S", "3S", "4S", "5S", "7H", "8D"])).toBe(1)
  })

  it("nunca sugere mais de 13", () => {
    const hand = [
      "AS",
      "KS",
      "QS",
      "JS",
      "10S",
      "9S",
      "8S",
      "7S",
      "6S",
      "5S",
      "4S",
      "3S",
      "2S",
    ] as const
    expect(suggestBid(hand)).toBeLessThanOrEqual(13)
  })

  it("na fase de lances a sugestão vem como ação de lance", () => {
    const game = buildEspadas({
      phase: "bidding",
      players: { p0: { hand: ["AS", "KS", "QS", "AH", "2C"] } },
    })
    const hints = hintsFor(game, "p0")
    expect(hints.suggestedBid).toBe(4)
    expect(hints.suggestions[0]?.action).toEqual({ type: "bid", amount: 4 })
    expect(hintsFor(game, "p1").suggestions).toEqual([])
  })
})

describe("ES-RF-10 cartas jogáveis, espadas em jogo e Zero em risco", () => {
  it("destaca as cartas jogáveis da própria vez", () => {
    const game = buildEspadas({
      currentPlayerId: "p1",
      trick: [{ playerId: "p0", card: "5H" }],
      players: { p1: { hand: ["2H", "9H", "AS", "3C"] } },
    })
    expect(hintsFor(game, "p1").playable).toEqual(["2H", "9H"])
    expect(hintsFor(game, "p2").playable).toEqual([])
  })

  it("conta as espadas ainda em jogo sem olhar as mãos dos outros", () => {
    const game = buildEspadas({
      spadesBroken: true,
      played: ["2S", "3S", "9H"],
      players: { p0: { hand: ["AS", "KS", "4C"] } },
    })
    expect(hintsFor(game, "p0").spadesLeft).toBe(13 - 2 - 2)
  })

  it("avisa quando o Zero do parceiro está ganhando a vaza", () => {
    const game = buildEspadas({
      currentPlayerId: "p2",
      trick: [
        { playerId: "p0", card: "KH" },
        { playerId: "p1", card: "2H" },
      ],
      players: { p0: { bid: 0, tricks: 0 }, p2: { hand: ["3H", "AH"] } },
    })
    expect(hintsFor(game, "p2").nilAtRiskId).toBe("p0")
  })

  it("não avisa quando o Zero de um adversário está ganhando", () => {
    const game = buildEspadas({
      currentPlayerId: "p2",
      trick: [{ playerId: "p1", card: "KH" }],
      players: { p1: { bid: 0, tricks: 0 }, p2: { hand: ["3H", "AH"] } },
    })
    expect(hintsFor(game, "p2").nilAtRiskId).toBeNull()
  })
})

describe("ES-RF-10 sugestões de jogada", () => {
  it("quem tem Zero tenta perder a vaza com a maior carta que não vence", () => {
    const game = buildEspadas({
      currentPlayerId: "p1",
      trick: [{ playerId: "p0", card: "9H" }],
      players: { p1: { bid: 0, tricks: 0, hand: ["2H", "8H", "KH"] } },
    })
    const [suggestion] = hintsFor(game, "p1").suggestions
    expect(suggestion?.action).toEqual({ type: "play", card: "8H" })
  })

  it("com o parceiro ganhando, joga a mais baixa", () => {
    const game = buildEspadas({
      currentPlayerId: "p2",
      trick: [
        { playerId: "p0", card: "AH" },
        { playerId: "p1", card: "3H" },
      ],
      players: { p2: { hand: ["5H", "KH"] } },
    })
    expect(hintsFor(game, "p2").suggestions[0]?.action).toEqual({ type: "play", card: "5H" })
  })

  it("com o adversário ganhando, joga a carta mais barata que vence", () => {
    const game = buildEspadas({
      currentPlayerId: "p2",
      trick: [
        { playerId: "p0", card: "3H" },
        { playerId: "p1", card: "9H" },
      ],
      players: { p2: { hand: ["5H", "JH", "KH"] } },
    })
    expect(hintsFor(game, "p2").suggestions[0]?.action).toEqual({ type: "play", card: "JH" })
  })

  it("sem como vencer, descarta a mais baixa", () => {
    const game = buildEspadas({
      currentPlayerId: "p2",
      trick: [
        { playerId: "p0", card: "3H" },
        { playerId: "p1", card: "AH" },
      ],
      players: { p2: { hand: ["5H", "JH"] } },
    })
    expect(hintsFor(game, "p2").suggestions[0]?.action).toEqual({ type: "play", card: "5H" })
  })

  it("ao abrir com carta alta fora de espadas, sugere abrir com ela", () => {
    const game = buildEspadas({ players: { p0: { hand: ["AD", "2C", "3S"] } } })
    expect(hintsFor(game, "p0").suggestions[0]?.action).toEqual({ type: "play", card: "AD" })
  })

  it("não sugere nada fora da vez", () => {
    const game = buildEspadas({ players: { p1: { hand: ["AD"] } } })
    expect(hintsFor(game, "p1").suggestions).toEqual([])
  })
})
