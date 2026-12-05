import { describe, expect, it } from "vitest"
import { describeEspadasEvent, namesOf } from "../../src/adapters/socket/games/espadas/messages.js"
import { rankOf, suitOf } from "../../src/domain/cards/card.js"
import { expireEspadas, playEspadas } from "../../src/domain/games/espadas/actions.js"
import { computeEspadasHints, suggestBid } from "../../src/domain/games/espadas/hints.js"
import type { EspadasGame } from "../../src/domain/games/espadas/model.js"
import { toEspadasView } from "../../src/domain/games/espadas/player-view.js"
import { startGame } from "../../src/domain/games/espadas/setup.js"
import { seededRandom, unwrap } from "../support/game-builder.js"
import { allEspadasCards } from "../support/espadas-builder.js"

const seatsFor = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: `p${index}`,
    nickname: `P${index}`,
    team: index % 2,
  }))

const start = (count: number, seed = 11) =>
  unwrap(startGame(seatsFor(count), "p0", seededRandom(seed)))

const untilHandCloses = (game: EspadasGame): EspadasGame => {
  const random = seededRandom(3)
  let next = game
  while (next.pending !== "nextHand") next = expireEspadas(next, random)
  return next
}

const tricksOf = (game: EspadasGame): number =>
  game.players.reduce((total, player) => total + player.tricks, 0)

describe("ES-RF-02 e ES-RN-02 1 contra 1", () => {
  it("dá 13 cartas a cada um e deixa 26 fora da mão", () => {
    const game = start(2)
    expect(game.players.map((player) => player.hand.length)).toEqual([13, 13])
    expect(new Set(allEspadasCards(game)).size).toBe(26)
    expect(game.players.map((player) => player.team)).toEqual([0, 1])
    expect(toEspadasView(game, "p0").tricksPerHand).toBe(13)
  })

  it("ES-RF-10 sugere lance maior porque só há um adversário", () => {
    const hand = [
      "9S",
      "5S",
      "3S",
      "AH",
      "KH",
      "7H",
      "QD",
      "JD",
      "4D",
      "AC",
      "10C",
      "6C",
      "2C",
    ] as const
    expect(suggestBid(hand, 4)).toBe(3)
    expect(suggestBid(hand, 2)).toBe(6)
  })

  it("fecha a mão com 13 vazas e pontua cada jogador sozinho", () => {
    const closed = untilHandCloses(start(2))
    expect(tricksOf(closed)).toBe(13)
    expect(closed.lastHand?.teams.map((team) => team.contract)).toEqual([1, 1])
  })
})

describe("ES-RF-02 e ES-RN-02 trios", () => {
  it("tira os quatro 2 e dá 8 cartas a cada um, com os times alternados", () => {
    const game = start(6)
    const dealt = allEspadasCards(game)
    expect(game.players.map((player) => player.hand.length)).toEqual([8, 8, 8, 8, 8, 8])
    expect(new Set(dealt).size).toBe(48)
    expect(dealt.some((card) => rankOf(card) === "2")).toBe(false)
    expect(game.players.map((player) => player.team)).toEqual([0, 1, 0, 1, 0, 1])
    expect(toEspadasView(game, "p0").tricksPerHand).toBe(8)
  })

  it("ES-RN-04 aceita lance de 0 a 8 e recusa 9", () => {
    const game = start(6)
    const refused = playEspadas(game, "p0", { type: "bid", amount: 9 })
    expect(refused).toEqual({ ok: false, error: "BID_OUT_OF_RANGE" })
    expect(playEspadas(game, "p0", { type: "bid", amount: 8 }).ok).toBe(true)
  })

  it("a vaza só fecha com 6 cartas e a mão com 8 vazas", () => {
    const random = seededRandom(4)
    let game = start(6)
    while (game.trick.length < 5) game = expireEspadas(game, random)
    expect(game.pending).toBeNull()
    game = expireEspadas(game, random)
    expect(game.pending).toBe("collect")
    const closed = untilHandCloses(game)
    expect(tricksOf(closed)).toBe(8)
    expect(closed.lastHand?.teams.map((team) => team.contract)).toEqual([3, 3])
  })

  it("ES-RF-10 conta as 12 espadas do baralho reduzido e sugere no máximo 8", () => {
    const game = start(6)
    const view = toEspadasView(game, "p0")
    const mine = view.hand.filter((card) => suitOf(card) === "S").length
    expect(computeEspadasHints(view).spadesLeft).toBe(12 - mine)
    const strong = ["AS", "KS", "QS", "JS", "10S", "9S", "8S", "7S", "AH", "AD", "AC"] as const
    expect(suggestBid(strong, 6)).toBe(8)
  })
})

describe("ES-RF-11 frases no singular no 1 contra 1", () => {
  it("concorda com o time de um jogador só", () => {
    const names = namesOf(start(2))
    expect(
      describeEspadasEvent(
        { type: "contractResult", team: 0, contract: 4, tricks: 3, points: -40 },
        names
      )
    ).toBe("P0 não cumpriu o contrato de 4 e fez 3 vazas (−40)")
    expect(describeEspadasEvent({ type: "bagPenalty", team: 1, count: 1 }, names)).toBe(
      "P1 chegou a 10 sacos e perdeu 100 pontos"
    )
    expect(describeEspadasEvent({ type: "matchWon", team: 1 }, names)).toBe("P1 venceu a partida")
  })
})
