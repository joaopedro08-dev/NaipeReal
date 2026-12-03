import { describe, expect, it } from "vitest"
import { espadasAdapter } from "../../src/adapters/socket/games/espadas/adapter.js"
import {
  describeEspadasEvent,
  describeEspadasHistory,
  ESPADAS_ERRORS,
  namesOf,
} from "../../src/adapters/socket/games/espadas/messages.js"
import type { EspadasEvent } from "../../src/domain/games/espadas/model.js"
import { buildEspadas } from "../support/espadas-builder.js"

const game = buildEspadas()
const names = namesOf(game)
const say = (event: EspadasEvent): string => describeEspadasEvent(event, names)

describe("ES-RF-11 frases do histórico em pt-BR", () => {
  it("descreve lances, jogadas, vazas e espadas quebradas", () => {
    expect(say({ type: "handDealt", number: 2, dealerId: "p3" })).toBe(
      "Mão 2: P3 distribuiu as cartas"
    )
    expect(say({ type: "bid", playerId: "p0", amount: 0 })).toBe("P0 deu Zero")
    expect(say({ type: "bid", playerId: "p0", amount: 1 })).toBe("P0 deu lance de 1 vaza")
    expect(say({ type: "bid", playerId: "p0", amount: 4 })).toBe("P0 deu lance de 4 vazas")
    expect(say({ type: "played", playerId: "p1", card: "QH" })).toBe("P1 jogou a dama de copas")
    expect(say({ type: "spadesBroken", playerId: "p2" })).toBe("P2 quebrou as espadas")
    expect(say({ type: "trickWon", playerId: "p3", number: 5 })).toBe("P3 ganhou a 5ª vaza")
  })

  it("descreve contrato cumprido e não cumprido", () => {
    expect(say({ type: "contractResult", team: 0, contract: 7, tricks: 9, points: 72 })).toBe(
      "P0 e P2 cumpriram o contrato de 7 com 9 vazas (+72)"
    )
    expect(say({ type: "contractResult", team: 1, contract: 7, tricks: 6, points: -70 })).toBe(
      "P1 e P3 não cumpriram o contrato de 7 e fizeram 6 vazas (−70)"
    )
  })

  it("descreve Zero, sacos e a penalidade de 10 sacos", () => {
    expect(say({ type: "nilResult", playerId: "p0", made: true })).toBe("P0 cumpriu o Zero (+100)")
    expect(say({ type: "nilResult", playerId: "p0", made: false })).toBe("P0 falhou no Zero (−100)")
    expect(say({ type: "bagsAdded", team: 0, count: 1, total: 6 })).toBe(
      "P0 e P2 ganharam 1 saco e somam 6"
    )
    expect(say({ type: "bagsAdded", team: 0, count: 3, total: 9 })).toBe(
      "P0 e P2 ganharam 3 sacos e somam 9"
    )
    expect(say({ type: "bagPenalty", team: 1, count: 1 })).toBe(
      "P1 e P3 chegaram a 10 sacos e perderam 100 pontos"
    )
    expect(say({ type: "bagPenalty", team: 1, count: 2 })).toBe(
      "P1 e P3 chegaram a 10 sacos e perderam 200 pontos"
    )
  })

  it("descreve tempo esgotado, saída e vitória", () => {
    expect(say({ type: "timedOut", playerId: "p2" })).toBe("O tempo de P2 acabou")
    expect(say({ type: "playerLeft", playerId: "p2" })).toBe("P2 saiu da partida")
    expect(say({ type: "tableIdle", hands: 3 })).toBe(
      "A mesa ficou parada por 3 mãos seguidas e a partida terminou pelo placar"
    )
    expect(say({ type: "matchWon", team: 0 })).toBe("P0 e P2 venceram a partida")
  })

  it("mostra o mais recente primeiro e respeita o limite", () => {
    const events: EspadasEvent[] = [
      { type: "bid", playerId: "p0", amount: 3 },
      { type: "bid", playerId: "p1", amount: 2 },
      { type: "bid", playerId: "p2", amount: 4 },
    ]
    expect(describeEspadasHistory({ ...game, events }, 2)).toEqual([
      "P2 deu lance de 4 vazas",
      "P1 deu lance de 2 vazas",
    ])
  })
})

describe("mensagens de erro", () => {
  it("todo erro do jogo tem frase em português", () => {
    for (const message of Object.values(ESPADAS_ERRORS)) {
      expect(message).toMatch(/[a-zà-ú]/i)
      expect(message.endsWith(".")).toBe(true)
    }
  })

  it("repete exatamente a frase dos outros jogos nos códigos que compartilha", () => {
    expect(ESPADAS_ERRORS.NOT_YOUR_TURN).toBe("Não é a sua vez.")
    expect(ESPADAS_ERRORS.CARD_NOT_IN_HAND).toBe("Essa carta não está na sua mão.")
    expect(ESPADAS_ERRORS.GAME_FINISHED).toBe("A partida já terminou.")
    expect(ESPADAS_ERRORS.INVALID_TEAMS).toBe("Os times precisam ter o mesmo número de jogadores.")
    expect(ESPADAS_ERRORS.TABLE_MOVING).toBe(
      "A mesa está andando: espere as cartas e o resultado da mão."
    )
  })
})

describe("esquema das ações", () => {
  const accepts = (payload: unknown) => espadasActionSchema(payload).success

  const espadasActionSchema = (payload: unknown) => espadasAdapter.actionSchema.safeParse(payload)

  it("aceita lance numérico e carta do baralho", () => {
    expect(accepts({ type: "bid", amount: 0 })).toBe(true)
    expect(accepts({ type: "bid", amount: 13 })).toBe(true)
    expect(accepts({ type: "play", card: "AS" })).toBe(true)
  })

  it("recusa cartas inventadas, campos extras e ações de outros jogos", () => {
    expect(accepts({ type: "play", card: "1S" })).toBe(false)
    expect(accepts({ type: "play", card: "AS", extra: true })).toBe(false)
    expect(accepts({ type: "bid", amount: "3" })).toBe(false)
    expect(accepts({ type: "draw" })).toBe(false)
  })
})
