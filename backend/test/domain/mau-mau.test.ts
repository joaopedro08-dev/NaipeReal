import { describe, expect, it } from "vitest"
import type { Card, Suit } from "../../src/domain/cards/card.js"
import { rankOf } from "../../src/domain/cards/card.js"
import {
  expireMauMau,
  playMauMau,
  removeMauMauPlayer,
} from "../../src/domain/games/mau-mau/actions.js"
import type { MauMauAction } from "../../src/domain/games/mau-mau/actions.js"
import { hasEffect } from "../../src/domain/games/mau-mau/cards.js"
import type { MauMauGame } from "../../src/domain/games/mau-mau/model.js"
import { toMauMauView } from "../../src/domain/games/mau-mau/player-view.js"
import { mauMauRules } from "../../src/domain/games/mau-mau/rules.js"
import { startGame } from "../../src/domain/games/mau-mau/setup.js"
import type { Seat } from "../../src/domain/shared/seat.js"
import { buildMauMau, allMauMauCards } from "../support/mau-mau-builder.js"
import { seededRandom, unwrap } from "../support/game-builder.js"

const random = seededRandom(7)

const seatsOf = (count: number): readonly Seat[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `p${index}`,
    nickname: `P${index}`,
    team: null,
  }))

const play = (
  game: MauMauGame,
  playerId: string,
  card: Card,
  extra: { suit?: Suit; callMau?: boolean } = {}
) => playMauMau(game, playerId, { type: "play", card, ...extra }, random)

const act = (game: MauMauGame, playerId: string, action: MauMauAction) =>
  playMauMau(game, playerId, action, random)

const handOf = (game: MauMauGame, playerId: string) =>
  game.players.find((player) => player.id === playerId)?.hand ?? []

describe("Mau-Mau: preparação (MM-RN-01 a MM-RN-04, AC-01)", () => {
  it.each([1, 6])("recusa %i jogador(es)", (count) => {
    const result = startGame(seatsOf(count), "p0", random)
    expect(result).toEqual({ ok: false, error: "MAU_MAU_PLAYER_COUNT" })
  })

  it.each([2, 3, 4, 5])("distribui 5 cartas para %i jogadores", (count) => {
    const game = unwrap(startGame(seatsOf(count), "p0", random))
    expect(game.players.every((player) => player.hand.length === 5)).toBe(true)
    expect(allMauMauCards(game)).toHaveLength(52)
    expect(new Set(allMauMauCards(game)).size).toBe(52)
    expect(game.turn.playerId).toBe("p0")
  })

  it("nunca vira uma carta com efeito como início do descarte", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const game = unwrap(startGame(seatsOf(3), "p1", seededRandom(seed)))
      expect(hasEffect(game.discard[0] as Card)).toBe(false)
      expect(game.discard).toHaveLength(1)
    }
  })

  it("declara as regras do catálogo", () => {
    expect(mauMauRules.playerCounts).toEqual([2, 3, 4, 5])
    expect(mauMauRules.teamCount).toBeNull()
    expect(mauMauRules.turnDurationMs).toBe(30_000)
  })
})

describe("Mau-Mau: jogada válida (MM-RN-05, MM-RF-04, AC-02, AC-03)", () => {
  const base = () =>
    buildMauMau({
      players: { a: { hand: ["KH", "9S", "QC"] }, b: { hand: ["2D", "3D"] } },
      discard: ["4H"],
    })

  it("aceita o mesmo naipe", () => {
    const next = unwrap(play(base(), "a", "KH"))
    expect(next.discard.at(-1)).toBe("KH")
    expect(next.turn.playerId).toBe("b")
    expect(next.turn.number).toBe(2)
  })

  it("aceita o mesmo valor e troca o naipe vigente", () => {
    const game = buildMauMau({
      players: { a: { hand: ["4S", "9S"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
    })
    expect(unwrap(play(game, "a", "4S")).suit).toBe("S")
  })

  it("recusa carta que não combina (AC-03)", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KS", "9D"] }, b: { hand: ["2D"] } },
      discard: ["7H"],
    })
    expect(play(game, "a", "KS")).toEqual({ ok: false, error: "CARD_NOT_PLAYABLE" })
  })

  it("recusa fora da vez sem alterar o estado (AC-02)", () => {
    const game = base()
    expect(play(game, "b", "2D")).toEqual({ ok: false, error: "NOT_YOUR_TURN" })
    expect(game).toEqual(base())
  })

  it("recusa carta que não está na mão", () => {
    expect(play(base(), "a", "AS")).toEqual({ ok: false, error: "CARD_NOT_IN_HAND" })
  })

  it("recusa ações depois do fim", () => {
    const game = { ...base(), endReason: "emptied" as const, winnerId: "a" }
    expect(play(game, "a", "KH")).toEqual({ ok: false, error: "GAME_FINISHED" })
  })
})

describe("Mau-Mau: Sete (MM-RN-08, AC-04, EB-03)", () => {
  it("soma 2 e passa a vez ao próximo", () => {
    const game = buildMauMau({
      players: { a: { hand: ["7H", "2C"] }, b: { hand: ["9S"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "7H", { callMau: true }))
    expect(next.penalty).toBe(2)
    expect(next.turn.playerId).toBe("b")
  })

  it("com penalidade, o próximo só joga outro 7 de qualquer naipe e a penalidade soma", () => {
    const game = buildMauMau({
      players: { a: { hand: ["7H", "2C"] }, b: { hand: ["7S", "9S", "KC"] } },
      discard: ["4H"],
    })
    const first = unwrap(play(game, "a", "7H", { callMau: true }))
    expect(play(first, "b", "9S")).toEqual({ ok: false, error: "CARD_NOT_PLAYABLE" })
    expect(unwrap(play(first, "b", "7S")).penalty).toBe(4)
  })

  it("quem compra a penalidade zera a pendência e perde a vez", () => {
    const game = buildMauMau({
      players: { a: { hand: ["7H", "2C"] }, b: { hand: ["9S"] }, c: { hand: ["3S"] } },
      discard: ["4H"],
      stock: ["2D", "3D", "4D", "5D"],
    })
    const first = unwrap(play(game, "a", "7H", { callMau: true }))
    const paid = unwrap(act(first, "b", { type: "draw" }))
    expect(paid.penalty).toBe(0)
    expect(handOf(paid, "b")).toHaveLength(3)
    expect(paid.turn.playerId).toBe("c")
  })

  it("permite comprar a penalidade mesmo tendo um 7", () => {
    const game = buildMauMau({
      players: { a: { hand: ["7S", "2C"] }, b: { hand: ["2D"] } },
      discard: ["7H"],
      penalty: 2,
    })
    expect(unwrap(act(game, "a", { type: "draw" })).penalty).toBe(0)
  })

  it("o máximo é 8 cartas com os quatro 7", () => {
    const game = buildMauMau({
      players: { a: { hand: ["7H", "9C", "9D"] }, b: { hand: ["7S", "9S"] } },
      discard: ["7C"],
      penalty: 4,
      stock: ["2C", "3C", "4C", "5C", "6C", "8C", "10C", "JC"],
    })
    const next = unwrap(play(game, "a", "7H"))
    expect(next.penalty).toBe(6)
  })

  it("a multa do Mau não cancela a penalidade do próximo (EB-03)", () => {
    const game = buildMauMau({
      players: { a: { hand: ["7H", "2C"] }, b: { hand: ["9S", "KC"] } },
      discard: ["4H"],
      stock: ["2D", "3D", "4D", "5D"],
    })
    const next = unwrap(play(game, "a", "7H"))
    expect(handOf(next, "a")).toHaveLength(3)
    expect(next.penalty).toBe(2)
    expect(next.turn.playerId).toBe("b")
  })
})

describe("Mau-Mau: Oito (MM-RN-09, EB-01, MM-RF-15)", () => {
  it("o próximo perde a vez e fica registrado", () => {
    const game = buildMauMau({
      players: { a: { hand: ["8H", "2C", "3C"] }, b: { hand: ["9S"] }, c: { hand: ["3S"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "8H"))
    expect(next.turn.playerId).toBe("c")
    expect(next.skippedId).toBe("b")
    expect(toMauMauView(next, "c").skippedId).toBe("b")
  })

  it("com 2 jogadores, quem jogou o 8 joga de novo com novo número de turno", () => {
    const game = buildMauMau({
      players: { a: { hand: ["8H", "2C", "3C"] }, b: { hand: ["9S"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "8H"))
    expect(next.turn.playerId).toBe("a")
    expect(next.turn.number).toBe(2)
    expect(next.skippedId).toBe("b")
  })

  it("pula quem já saiu da partida", () => {
    const game = buildMauMau({
      players: {
        a: { hand: ["8H", "2C", "3C"] },
        b: { hand: [], status: "left" },
        c: { hand: ["3S"] },
        d: { hand: ["4S"] },
      },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "8H"))
    expect(next.skippedId).toBe("c")
    expect(next.turn.playerId).toBe("d")
  })
})

describe("Mau-Mau: Valete (MM-RN-06, MM-RN-10, AC-05, EB-02, EB-11)", () => {
  const game = () =>
    buildMauMau({
      players: { a: { hand: ["JC", "2C", "3C"] }, b: { hand: ["9S", "2D"] } },
      discard: ["4H"],
    })

  it("exige o naipe", () => {
    expect(play(game(), "a", "JC")).toEqual({ ok: false, error: "SUIT_REQUIRED" })
  })

  it("define o naipe vigente", () => {
    const next = unwrap(play(game(), "a", "JC", { suit: "H" }))
    expect(next.suit).toBe("H")
    expect(next.discard.at(-1)).toBe("JC")
  })

  it("vale sobre qualquer carta", () => {
    const stuck = buildMauMau({
      players: { a: { hand: ["JD", "2C"] }, b: { hand: ["9S"] } },
      discard: ["KS"],
    })
    expect(unwrap(play(stuck, "a", "JD", { suit: "C" })).suit).toBe("C")
  })

  it("é recusado com penalidade pendente (EB-02)", () => {
    const pending = buildMauMau({
      players: { a: { hand: ["JC", "2C"] }, b: { hand: ["9S"] } },
      discard: ["7H"],
      penalty: 4,
    })
    expect(play(pending, "a", "JC", { suit: "H" })).toEqual({
      ok: false,
      error: "CARD_NOT_PLAYABLE",
    })
  })

  it("não aceita naipe em outra carta", () => {
    const other = buildMauMau({
      players: { a: { hand: ["KH", "2C"] }, b: { hand: ["9S"] } },
      discard: ["4H"],
    })
    expect(play(other, "a", "KH", { suit: "S" })).toEqual({
      ok: false,
      error: "SUIT_NOT_ALLOWED",
    })
  })

  it("como última carta vence na hora sem exigir o naipe (EB-11)", () => {
    const last = buildMauMau({
      players: { a: { hand: ["JC"] }, b: { hand: ["9S"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(last, "a", "JC"))
    expect(next.endReason).toBe("emptied")
    expect(next.winnerId).toBe("a")
  })
})

describe("Mau-Mau: Ás (MM-RN-11, EB-04, D-09)", () => {
  it("o mesmo jogador joga de novo com novo número de turno", () => {
    const game = buildMauMau({
      players: { a: { hand: ["AH", "2C", "3C"] }, b: { hand: ["9S"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "AH"))
    expect(next.turn.playerId).toBe("a")
    expect(next.turn.number).toBe(2)
    expect(next.turn.stage).toBe("start")
  })

  it("recusa o Ás que esvaziaria a mão", () => {
    const game = buildMauMau({
      players: { a: { hand: ["AH"] }, b: { hand: ["9S"] } },
      discard: ["4H"],
    })
    expect(play(game, "a", "AH")).toEqual({ ok: false, error: "ACE_AS_LAST_CARD" })
  })

  it("o Ás sozinho não conta como jogável e o jogador compra", () => {
    const game = buildMauMau({
      players: { a: { hand: ["AH"] }, b: { hand: ["9S"] } },
      discard: ["4H"],
      stock: ["2C", "3C"],
    })
    const view = toMauMauView(game, "a")
    expect(view.moves.play).toEqual([])
    expect(view.moves.draw).toBe(true)
    expect(unwrap(act(game, "a", { type: "draw" })).turn.stage).toBe("start")
  })
})

describe("Mau-Mau: o aviso 'Mau' (MM-RN-12, MM-RN-19, MM-RF-19, AC-06, EB-12, EB-13)", () => {
  const penultimate = () =>
    buildMauMau({
      players: { a: { hand: ["KH", "9S"] }, b: { hand: ["2D", "3D"] } },
      discard: ["4H"],
      stock: ["2C", "3C", "4C", "6C"],
    })

  it("multa 2 cartas quem fica com uma e esquece o aviso", () => {
    const next = unwrap(play(penultimate(), "a", "KH"))
    expect(handOf(next, "a")).toHaveLength(3)
  })

  it("não multa quando o aviso é dado", () => {
    const next = unwrap(play(penultimate(), "a", "KH", { callMau: true }))
    expect(handOf(next, "a")).toHaveLength(1)
  })

  it("ignora o aviso quando a mão não fica com 1 carta (EB-12)", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KH", "9S", "2S"] }, b: { hand: ["2D", "3D"] } },
      discard: ["4H"],
    })
    expect(handOf(unwrap(play(game, "a", "KH", { callMau: true })), "a")).toHaveLength(2)
  })

  it("não multa quem esvazia a mão (MM-RN-19)", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KH"] }, b: { hand: ["2D", "3D"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "KH"))
    expect(next.winnerId).toBe("a")
    expect(handOf(next, "a")).toHaveLength(0)
  })

  it("não multa quando a mão chega a 1 carta por comprar penalidade (EB-13)", () => {
    const game = buildMauMau({
      players: { a: { hand: [] }, b: { hand: ["2D"] } },
      discard: ["7H"],
      penalty: 2,
      turn: { playerId: "b" },
    })
    const next = unwrap(act(game, "b", { type: "draw" }))
    expect(handOf(next, "b")).toHaveLength(3)
  })

  it("quando o Ás deixa 1 carta sem aviso, a multa vale e o jogador joga de novo", () => {
    const game = buildMauMau({
      players: { a: { hand: ["AH", "2C"] }, b: { hand: ["9S"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "AH"))
    expect(handOf(next, "a")).toHaveLength(3)
    expect(next.turn.playerId).toBe("a")
  })
})

describe("Mau-Mau: comprar e passar (MM-RN-07, MM-RF-20, EB-10)", () => {
  it("recusa comprar tendo carta jogável", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KH", "9S"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
    })
    expect(act(game, "a", { type: "draw" })).toEqual({ ok: false, error: "HAS_PLAYABLE_CARD" })
  })

  it("carta comprada jogável mantém o turno, o número e deixa jogar ou passar", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S", "KC"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
      stock: ["5H", "2C"],
    })
    const next = unwrap(act(game, "a", { type: "draw" }))
    expect(next.turn.playerId).toBe("a")
    expect(next.turn.number).toBe(game.turn.number)
    expect(next.turn.stage).toBe("drawn")
    expect(toMauMauView(next, "a").drawnCard).toBe("5H")
    expect(toMauMauView(next, "b").drawnCard).toBeNull()
    expect(toMauMauView(next, "a").moves.pass).toBe(true)
    const passed = unwrap(act(next, "a", { type: "pass" }))
    expect(passed.turn.playerId).toBe("b")
    expect(handOf(passed, "a")).toContain("5H")
  })

  it("carta comprada jogável pode ser jogada", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S", "KC"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
      stock: ["5H"],
    })
    const drawn = unwrap(act(game, "a", { type: "draw" }))
    const next = unwrap(play(drawn, "a", "5H"))
    expect(next.discard.at(-1)).toBe("5H")
  })

  it("carta comprada que não serve passa a vez sozinha", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S", "KC"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
      stock: ["2C"],
    })
    const next = unwrap(act(game, "a", { type: "draw" }))
    expect(next.turn.playerId).toBe("b")
    expect(next.turn.number).toBe(2)
  })

  it("recusa passar sem ter comprado uma carta jogável", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S", "KC"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
    })
    expect(act(game, "a", { type: "pass" })).toEqual({ ok: false, error: "NOTHING_TO_PASS" })
  })

  it("o segundo toque na mesma carta é recusado porque a vez já passou (EB-10)", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KH", "9S", "2S"] }, b: { hand: ["2D", "3D"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "KH"))
    expect(play(next, "a", "9S")).toEqual({ ok: false, error: "NOT_YOUR_TURN" })
  })
})

describe("Mau-Mau: monte vazio (MM-RN-14, EB-05, EB-06)", () => {
  it("sem cartas para comprar e descarte de 1 carta, a vez passa", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S", "KC"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
      stock: [],
    })
    const next = unwrap(act(game, "a", { type: "draw" }))
    expect(next.turn.playerId).toBe("b")
    expect(handOf(next, "a")).toHaveLength(2)
    expect(next.idleTurns).toBe(1)
  })

  it("reembaralha o descarte, menos o topo, e a compra segue", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S", "KC"] }, b: { hand: ["2D"] } },
      discard: ["2C", "3C", "5D", "4H"],
      stock: [],
    })
    const next = unwrap(act(game, "a", { type: "draw" }))
    expect(handOf(next, "a")).toHaveLength(3)
    expect(next.discard).toEqual(["4H"])
    expect(next.stock).toHaveLength(2)
    expect(allMauMauCards(next)).toHaveLength(allMauMauCards(game).length)
  })

  it("a penalidade compra as cartas que houver", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S"] }, b: { hand: ["2D"] } },
      discard: ["7H"],
      penalty: 4,
      stock: ["2C"],
    })
    const next = unwrap(act(game, "a", { type: "draw" }))
    expect(handOf(next, "a")).toHaveLength(2)
    expect(next.penalty).toBe(0)
  })
})

describe("Mau-Mau: impasse (MM-RN-15, D-13)", () => {
  const stalled = (hands: Readonly<Record<string, readonly Card[]>>) =>
    buildMauMau({
      players: Object.fromEntries(
        Object.entries(hands).map(([id, hand]) => [id, { hand }])
      ),
      discard: ["4H"],
      stock: [],
    })

  it("termina quando todos passam em seguida, e vence quem tem menos cartas", () => {
    let game = stalled({ a: ["9S", "KC"], b: ["2D"], c: ["3S", "QC"] })
    game = unwrap(act(game, "a", { type: "draw" }))
    game = unwrap(act(game, "b", { type: "draw" }))
    game = unwrap(act(game, "c", { type: "draw" }))
    expect(game.endReason).toBe("deadlock")
    expect(game.winnerId).toBe("b")
  })

  it("empate no menor número de cartas não tem vencedor", () => {
    let game = stalled({ a: ["9S", "KC"], b: ["2D", "6S"] })
    game = unwrap(act(game, "a", { type: "draw" }))
    game = unwrap(act(game, "b", { type: "draw" }))
    expect(game.endReason).toBe("deadlock")
    expect(game.winnerId).toBeNull()
    expect(mauMauRules.winnerIds?.(game)).toEqual([])
  })

  it("estouros de tempo seguidos sem monte também encerram a partida", () => {
    let game = stalled({ a: ["9S", "KC"], b: ["2D"] })
    for (let step = 0; step < 4 && game.endReason === null; step++) {
      game = expireMauMau(game, random)
    }
    expect(game.endReason).toBe("deadlock")
  })

  it("uma jogada zera a contagem de passes", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KH", "9S"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
      stock: [],
      idleTurns: 1,
    })
    expect(unwrap(play(game, "a", "KH", { callMau: true })).idleTurns).toBe(0)
  })
})

describe("Mau-Mau: estouro de tempo (MM-RN-17, AC-07, EB-07)", () => {
  it("compra uma carta e passa a vez, mesmo que a comprada seja jogável", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S", "KH"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
      stock: ["5H"],
    })
    const next = expireMauMau(game, random)
    expect(handOf(next, "a")).toEqual(["9S", "KH", "5H"])
    expect(next.turn.playerId).toBe("b")
    expect(next.events.map((event) => event.type)).toContain("timedOut")
  })

  it("com penalidade pendente, compra a penalidade", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S"] }, b: { hand: ["2D"] } },
      discard: ["7H"],
      penalty: 4,
      stock: ["2C", "3C", "4C", "5C"],
    })
    const next = expireMauMau(game, random)
    expect(handOf(next, "a")).toHaveLength(5)
    expect(next.penalty).toBe(0)
  })

  it("se já comprou uma carta jogável e não decidiu, só passa a vez (EB-07)", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S", "5H"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
      turn: { stage: "drawn", drawn: "5H" },
    })
    const next = expireMauMau(game, random)
    expect(handOf(next, "a")).toEqual(["9S", "5H"])
    expect(next.turn.playerId).toBe("b")
  })

  it("não elimina ninguém e é inofensivo depois do fim", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S"] }, b: { hand: ["2D"] } },
      discard: ["4H"],
    })
    expect(expireMauMau(game, random).players.every((player) => player.status === "playing")).toBe(
      true
    )
    const finished = { ...game, endReason: "emptied" as const, winnerId: "a" }
    expect(expireMauMau(finished, random)).toBe(finished)
  })
})

describe("Mau-Mau: saída de jogador (MM-RN-18, EB-08, EB-14)", () => {
  it("devolve as cartas ao monte e passa a vez com a penalidade para o seguinte", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S", "KC"] }, b: { hand: ["2D"] }, c: { hand: ["3S"] } },
      discard: ["7H"],
      penalty: 4,
      turn: { playerId: "a" },
    })
    const next = removeMauMauPlayer(game, "a", random)
    expect(next.turn.playerId).toBe("b")
    expect(next.penalty).toBe(4)
    expect(next.stock).toHaveLength(game.stock.length + 2)
    expect(allMauMauCards(next)).toHaveLength(allMauMauCards(game).length)
  })

  it("quem sai fora da vez não muda a vez", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S"] }, b: { hand: ["2D"] }, c: { hand: ["3S"] } },
    })
    const next = removeMauMauPlayer(game, "c", random)
    expect(next.turn.playerId).toBe("a")
    expect(next.turn.number).toBe(game.turn.number)
  })

  it("sobrando 1 jogador, a partida termina por abandono e ele vence", () => {
    const game = buildMauMau({
      players: { a: { hand: ["9S"] }, b: { hand: ["2D"] } },
    })
    const next = removeMauMauPlayer(game, "a", random)
    expect(next.endReason).toBe("abandoned")
    expect(next.winnerId).toBe("b")
  })

  it("ignora quem já saiu", () => {
    const game = buildMauMau({
      players: { a: { hand: [] , status: "left" }, b: { hand: ["2D"] }, c: { hand: ["3S"] } },
      turn: { playerId: "b" },
    })
    expect(removeMauMauPlayer(game, "a", random)).toBe(game)
  })
})

describe("Mau-Mau: fim da partida (MM-RN-13, AC-08)", () => {
  it("quem esvazia a mão vence na hora, sem dizer 'Mau Mau'", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KH"] }, b: { hand: ["2D", "3D"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "KH"))
    expect(next.endReason).toBe("emptied")
    expect(mauMauRules.isFinished(next)).toBe(true)
    expect(mauMauRules.winnerIds?.(next)).toEqual(["a"])
  })

  it("um 7 como última carta também vence, sem penalidade para ninguém", () => {
    const game = buildMauMau({
      players: { a: { hand: ["7H"] }, b: { hand: ["2D", "3D"] } },
      discard: ["4H"],
    })
    const next = unwrap(play(game, "a", "7H"))
    expect(next.winnerId).toBe("a")
    expect(handOf(next, "b")).toHaveLength(2)
  })
})

describe("Mau-Mau: visão do jogador (MM-RN-16, AC-09)", () => {
  it("mostra só os dados públicos e a própria mão", () => {
    const game = unwrap(startGame(seatsOf(3), "p0", seededRandom(11)))
    const view = toMauMauView(game, "p1")
    expect(view.hand).toEqual(handOf(game, "p1"))
    expect(view).not.toHaveProperty("stock")
    expect(view.stockSize).toBe(game.stock.length)
    expect(view.players.map((player) => player.handSize)).toEqual([5, 5, 5])
    expect(view.moves.play).toEqual([])
    expect(rankOf(view.discardTop)).toBeDefined()
  })

  it("lista as cartas jogáveis só para quem tem a vez", () => {
    const game = buildMauMau({
      players: { a: { hand: ["KH", "9S", "QC"] }, b: { hand: ["2H", "3D"] } },
      discard: ["4H"],
    })
    expect(toMauMauView(game, "a").moves.play).toEqual(["KH"])
    expect(toMauMauView(game, "a").moves.draw).toBe(false)
    expect(toMauMauView(game, "b").moves).toEqual({ play: [], draw: false, pass: false })
  })
})
