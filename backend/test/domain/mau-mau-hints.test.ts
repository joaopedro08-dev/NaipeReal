import { describe, expect, it } from "vitest"
import { computeMauMauHints } from "../../src/domain/games/mau-mau/hints.js"
import { toMauMauView } from "../../src/domain/games/mau-mau/player-view.js"
import { buildMauMau } from "../support/mau-mau-builder.js"

const hintsOf = (game: ReturnType<typeof buildMauMau>, viewerId = "a") =>
  computeMauMauHints(toMauMauView(game, viewerId))

describe("dicas do Mau-Mau (MM-RF-09, MM-RF-10, AC-10)", () => {
  it("lista só as cartas jogáveis da própria mão", () => {
    const hints = hintsOf(
      buildMauMau({
        players: { a: { hand: ["KH", "9S", "QC"] }, b: { hand: ["2H", "3D"] } },
        discard: ["4H"],
      })
    )
    expect(hints.playable).toEqual(["KH"])
    expect(hints.suggestions[0]?.action).toEqual({ type: "play", card: "KH", callMau: false })
  })

  it("sugere o naipe mais frequente da mão ao jogar o Valete", () => {
    const hints = hintsOf(
      buildMauMau({
        players: { a: { hand: ["JC", "2S", "9S", "KD"] }, b: { hand: ["2H", "3D"] } },
        discard: ["4H"],
      })
    )
    expect(hints.suggestions[0]).toMatchObject({
      advice: "playJack",
      action: { type: "play", card: "JC", suit: "S", callMau: false },
      suit: "S",
    })
  })

  it("avisa para ligar o Mau quando a jogada deixa 1 carta", () => {
    const hints = hintsOf(
      buildMauMau({
        players: { a: { hand: ["KH", "9S"] }, b: { hand: ["2H", "3D"] } },
        discard: ["4H"],
      })
    )
    expect(hints.suggestions[0]?.action).toMatchObject({ callMau: true })
  })

  it("avisa quando um adversário está com 1 carta e prefere atacar com o 7", () => {
    const hints = hintsOf(
      buildMauMau({
        players: { a: { hand: ["7H", "KH", "2S"] }, b: { hand: ["3D"] } },
        discard: ["4H"],
      })
    )
    expect(hints.lastCardIds).toEqual(["b"])
    expect(hints.suggestions[0]).toMatchObject({ advice: "attack", card: "7H" })
  })

  it("com penalidade, responde com 7 ou manda comprar", () => {
    const answer = hintsOf(
      buildMauMau({
        players: { a: { hand: ["7S", "KH"] }, b: { hand: ["3D", "2D"] } },
        discard: ["7H"],
        penalty: 2,
      })
    )
    expect(answer.suggestions[0]).toMatchObject({ advice: "answerSeven", card: "7S" })
    const pay = hintsOf(
      buildMauMau({
        players: { a: { hand: ["9S", "KH"] }, b: { hand: ["3D", "2D"] } },
        discard: ["7H"],
        penalty: 2,
      })
    )
    expect(pay.suggestions[0]).toMatchObject({ advice: "payPenalty", action: { type: "draw" } })
  })

  it("sem carta jogável, manda comprar", () => {
    const hints = hintsOf(
      buildMauMau({
        players: { a: { hand: ["9S", "KC"] }, b: { hand: ["3D", "2D"] } },
        discard: ["4H"],
      })
    )
    expect(hints.suggestions[0]).toMatchObject({ advice: "draw" })
  })

  it("não sugere nada fora da vez e não vaza dados dos outros", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KH", "9S"] }, b: { hand: ["2H", "3D"] } },
      discard: ["4H"],
    })
    const hints = hintsOf(game, "b")
    expect(hints.suggestions).toEqual([])
    expect(hints.playable).toEqual([])
    expect(JSON.stringify(hints)).not.toContain("KH")
  })
})
