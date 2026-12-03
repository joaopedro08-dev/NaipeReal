import { describe, expect, it } from "vitest"
import {
  mauMauActionSchema,
  mauMauAdapter,
} from "../../src/adapters/socket/games/mau-mau/adapter.js"
import {
  describeMauMauEvent,
  describeMauMauSuggestion,
  MAU_MAU_ERRORS,
} from "../../src/adapters/socket/games/mau-mau/messages.js"
import type { MauMauSuggestion } from "../../src/domain/games/mau-mau/hints.js"
import type { MauMauEvent } from "../../src/domain/games/mau-mau/model.js"
import { buildMauMau } from "../support/mau-mau-builder.js"

const nameOf = (id: string) => ({ ana: "Ana", beto: "Beto" })[id] ?? "Jogador"

describe("MM-RF-11 frases do histórico", () => {
  it.each<[MauMauEvent, string]>([
    [{ type: "dealt", top: "5C" }, "O descarte começa com o 5 de paus"],
    [{ type: "played", playerId: "ana", card: "7H" }, "Ana jogou o 7 de copas"],
    [{ type: "drew", playerId: "beto", count: 1 }, "Beto comprou 1 carta"],
    [{ type: "passed", playerId: "beto" }, "Beto passou a vez"],
    [{ type: "skipped", playerId: "beto" }, "Beto perdeu a vez"],
    [{ type: "chose", playerId: "ana", suit: "S" }, "Ana escolheu espadas"],
    [{ type: "paidPenalty", playerId: "beto", count: 4 }, "Beto comprou 4 cartas de penalidade"],
    [{ type: "calledMau", playerId: "ana" }, 'Ana disse "Mau"'],
    [{ type: "forgotMau", playerId: "ana", count: 2 }, 'Ana esqueceu o "Mau" e comprou 2 cartas'],
    [
      { type: "restocked", count: 30 },
      "O descarte foi embaralhado e virou o monte de compra (30 cartas)",
    ],
    [{ type: "timedOut", playerId: "beto" }, "O tempo de Beto acabou"],
    [
      { type: "playerLeft", playerId: "beto", returnedCount: 5 },
      "Beto saiu da partida e 5 cartas voltaram ao monte",
    ],
    [{ type: "won", playerId: "ana" }, "Ana venceu a partida"],
    [
      { type: "deadlock", winnerId: "ana" },
      "Ninguém tem como comprar nem jogar: Ana venceu com menos cartas",
    ],
    [
      { type: "deadlock", winnerId: null },
      "Ninguém tem como comprar nem jogar: a partida terminou empatada",
    ],
  ])("%j vira frase", (event, sentence) => {
    expect(describeMauMauEvent(event, nameOf)).toBe(sentence)
  })

  it("não revela a carta comprada", () => {
    const sentence = describeMauMauEvent({ type: "drew", playerId: "ana", count: 2 }, nameOf)
    expect(sentence).toBe("Ana comprou 2 cartas")
  })
})

describe("frases das dicas do Mau-Mau", () => {
  it.each<[MauMauSuggestion, string]>([
    [
      { action: { type: "draw" }, advice: "draw", card: null, suit: null },
      "Compre uma carta: nenhuma da sua mão combina com o descarte.",
    ],
    [
      { action: { type: "draw" }, advice: "payPenalty", card: null, suit: null },
      "Compre a penalidade: você não tem um 7 para responder.",
    ],
    [
      { action: { type: "play", card: "7S" }, advice: "answerSeven", card: "7S", suit: null },
      "Responda com o 7 de espadas: a penalidade sobe e passa para o próximo.",
    ],
    [
      { action: { type: "play", card: "JC" }, advice: "playJack", card: "JC", suit: "H" },
      "Jogue o valete de paus e escolha copas: é o naipe que mais aparece na sua mão.",
    ],
    [
      { action: { type: "play", card: "JC" }, advice: "playJack", card: "JC", suit: null },
      "Jogue o valete de paus e escolha o naipe que quiser.",
    ],
    [
      { action: { type: "play", card: "8D" }, advice: "attack", card: "8D", suit: null },
      "Jogue o 8 de ouros: o próximo está com poucas cartas e sente o efeito.",
    ],
    [
      { action: { type: "play", card: "KH" }, advice: "play", card: "KH", suit: null },
      "Jogue o rei de copas: combina com o descarte e poupa as suas cartas coringa.",
    ],
  ])("%j vira frase", (suggestion, sentence) => {
    expect(describeMauMauSuggestion(suggestion)).toBe(sentence)
  })
})

describe("mensagens de erro e contrato do Mau-Mau", () => {
  it("tem uma frase para cada código", () => {
    expect(Object.values(MAU_MAU_ERRORS).every((message) => message.length > 10)).toBe(true)
    expect(MAU_MAU_ERRORS.ACE_AS_LAST_CARD).toBe("O Ás não pode ser a sua última carta.")
  })

  it("aceita callMau e naipe opcionais e rejeita campos extras", () => {
    expect(mauMauActionSchema.safeParse({ type: "play", card: "7H" }).success).toBe(true)
    expect(
      mauMauActionSchema.safeParse({ type: "play", card: "JH", suit: "S", callMau: true }).success
    ).toBe(true)
    expect(mauMauActionSchema.safeParse({ type: "draw" }).success).toBe(true)
    expect(mauMauActionSchema.safeParse({ type: "pass" }).success).toBe(true)
    expect(mauMauActionSchema.safeParse({ type: "play", card: "1H" }).success).toBe(false)
    expect(mauMauActionSchema.safeParse({ type: "play", card: "7H", suit: "X" }).success).toBe(
      false
    )
    expect(mauMauActionSchema.safeParse({ type: "draw", extra: 1 }).success).toBe(false)
  })

  it("apresenta o estado sem o monte e com o histórico em português", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KH", "9S"] }, b: { hand: ["2H", "3D"] } },
      discard: ["4H"],
    })
    const view = mauMauAdapter.presenter(game)("a") as unknown as Record<string, unknown>
    expect(view.kind).toBe("mau-mau")
    expect(view).not.toHaveProperty("stock")
    expect(view).not.toHaveProperty("events")
    expect(view).not.toHaveProperty("viewerId")
    expect(view.history).toEqual([])
  })
})
