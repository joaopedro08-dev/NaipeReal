import { describe, expect, it } from "vitest"

import {
  canCallMau,
  describeHand,
  describeNextStep,
  describePenalty,
  describeResult,
  describeSkip,
  describeTurn,
  explainEnd,
  impactOf,
  needsSuit,
  standingsOf,
} from "@/lib/game/domain/mau-mau/guide"
import { buildMauMau } from "@/lib/game/domain/mau-mau/test-fixtures"

describe("MM-RF-07 Mau! só com duas cartas na vez", () => {
  it("libera o aviso só com duas cartas e jogada possível", () => {
    const two = buildMauMau({
      hand: ["KH", "9S"],
      moves: { play: ["KH"], draw: false, pass: false },
    })
    expect(canCallMau(two)).toBe(true)
    expect(canCallMau(buildMauMau())).toBe(false)
    expect(
      canCallMau(
        buildMauMau({
          hand: ["KH", "9S"],
          moves: { play: [], draw: true, pass: false },
        })
      )
    ).toBe(false)
  })
})

describe("destaque das cartas de efeito", () => {
  it("marca 7, 8, Ás e Valete e ignora as demais", () => {
    expect(impactOf("7D")?.tone).toBe("attack")
    expect(impactOf("8S")?.tone).toBe("skip")
    expect(impactOf("AH")?.tone).toBe("again")
    expect(impactOf("JC")?.tone).toBe("wild")
    expect(impactOf("KH")).toBeNull()
  })
})

describe("MM-RF-08 escolha de naipe do Valete", () => {
  it("pede naipe com o Valete, menos quando é a última carta", () => {
    expect(needsSuit("JC", 5)).toBe(true)
    expect(needsSuit("JC", 1)).toBe(false)
    expect(needsSuit("KH", 5)).toBe(false)
  })
})

describe("MM-RF-12 penalidade e vez perdida", () => {
  it("mostra a penalidade acumulada", () => {
    expect(describePenalty(0)).toBeNull()
    expect(describePenalty(4)).toBe("+4")
  })

  it("avisa quem perdeu a vez por causa do 8", () => {
    expect(describeSkip(buildMauMau(), "eu")).toBeNull()
    expect(describeSkip(buildMauMau({ skippedId: "eu" }), "eu")).toBe(
      "Você perdeu a vez por causa do 8."
    )
    expect(describeSkip(buildMauMau({ skippedId: "beto" }), "eu")).toBe(
      "Beto perdeu a vez por causa do 8."
    )
  })
})

describe("MM-RF-13 orientação da vez", () => {
  it("diz de quem é a vez", () => {
    expect(describeTurn(buildMauMau(), "eu")).toBe("Sua vez")
    expect(describeTurn(buildMauMau({ currentPlayerId: "caio" }), "eu")).toBe(
      "Vez de Caio"
    )
  })

  it("explica o próximo passo em cada situação", () => {
    expect(
      describeNextStep(buildMauMau({ currentPlayerId: "beto" }), "eu")
    ).toBe("Aguarde a vez de Beto.")
    expect(describeNextStep(buildMauMau(), "eu")).toBe(
      "Jogue uma carta de copas ou do mesmo valor do descarte."
    )
    expect(
      describeNextStep(
        buildMauMau({ moves: { play: [], draw: true, pass: false } }),
        "eu"
      )
    ).toBe("Nenhuma carta serve: compre uma do monte.")
    expect(
      describeNextStep(
        buildMauMau({
          penalty: 4,
          moves: { play: [], draw: true, pass: false },
        }),
        "eu"
      )
    ).toBe("Sem 7 na mão: compre 4 cartas.")
    expect(
      describeNextStep(
        buildMauMau({
          penalty: 2,
          moves: { play: ["7D"], draw: true, pass: false },
        }),
        "eu"
      )
    ).toBe("Jogue um 7 para passar a penalidade, ou compre 2 cartas.")
    expect(
      describeNextStep(
        buildMauMau({
          stage: "drawn",
          moves: { play: ["KH"], draw: false, pass: true },
        }),
        "eu"
      )
    ).toBe(
      "A carta que você comprou serve: jogue-a ou fique com ela e passe a vez."
    )
  })
})

describe("MM-RF-15 fim da partida", () => {
  const finished = buildMauMau({
    winnerId: "beto",
    endReason: "emptied",
    players: [
      { id: "eu", nickname: "Ana", handSize: 3, status: "playing" },
      { id: "beto", nickname: "Beto", handSize: 0, status: "playing" },
      { id: "caio", nickname: "Caio", handSize: 1, status: "left" },
    ],
  })

  it("anuncia o resultado e o motivo", () => {
    expect(describeResult(finished, "eu")).toBe("Beto venceu")
    expect(describeResult(finished, "beto")).toBe("Você venceu!")
    expect(
      describeResult(
        buildMauMau({ winnerId: null, endReason: "deadlock" }),
        "eu"
      )
    ).toBe("Empate")
    expect(explainEnd(finished)).toBe("Esvaziou a mão primeiro.")
    expect(explainEnd(buildMauMau({ endReason: "abandoned" }))).toBe(
      "Os outros jogadores saíram, e a partida terminou."
    )
    expect(
      explainEnd(buildMauMau({ endReason: "deadlock", winnerId: "eu" }))
    ).toBe(
      "Ninguém conseguiu comprar nem jogar, então venceu quem tinha menos cartas."
    )
  })

  it("ordena o vencedor primeiro e quem saiu por último", () => {
    expect(standingsOf(finished).map((player) => player.id)).toEqual([
      "beto",
      "eu",
      "caio",
    ])
  })

  it("descreve a mão de cada jogador", () => {
    const [winner, mine, left] = standingsOf(finished)
    expect(describeHand(winner)).toBe("0 cartas")
    expect(describeHand(mine)).toBe("3 cartas")
    expect(describeHand(left)).toBe("saiu")
    expect(
      describeHand({ id: "x", nickname: "X", handSize: 1, status: "playing" })
    ).toBe("1 carta: Mau!")
  })
})
