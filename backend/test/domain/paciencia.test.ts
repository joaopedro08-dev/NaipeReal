import { describe, expect, it } from "vitest"
import {
  pacienciaActionSchema,
  pacienciaAdapter,
} from "../../src/adapters/socket/games/paciencia/adapter.js"
import { createFullDeck } from "../../src/domain/cards/card.js"
import type { PacienciaAction } from "../../src/domain/games/paciencia/actions.js"
import { findAdvice } from "../../src/domain/games/paciencia/analysis.js"
import type { PacienciaGame } from "../../src/domain/games/paciencia/model.js"
import { toPacienciaView } from "../../src/domain/games/paciencia/player-view.js"
import { pacienciaRules } from "../../src/domain/games/paciencia/rules.js"
import type { Seat } from "../../src/domain/shared/seat.js"
import { seededRandom, unwrap } from "../support/game-builder.js"
import { buildLayout, buildPaciencia } from "../support/paciencia-builder.js"

const SEAT: Seat = { id: "ana", nickname: "Ana", team: null }
const random = seededRandom(7)

const deal = (seed = 1): PacienciaGame =>
  unwrap(pacienciaRules.start([SEAT], SEAT.id, seededRandom(seed)))

const play = (game: PacienciaGame, action: PacienciaAction) =>
  pacienciaRules.play(game, SEAT.id, action, random)

const accept = (game: PacienciaGame, action: PacienciaAction): PacienciaGame =>
  unwrap(play(game, action))

const refusal = (game: PacienciaGame, action: PacienciaAction): string => {
  const result = play(game, action)
  if (result.ok) throw new Error("esperava recusa")
  return result.error
}

const view = (game: PacienciaGame) => toPacienciaView(game, SEAT.id)

const allCards = (game: PacienciaGame): readonly string[] => [
  ...game.layout.columns.flatMap((column) => [...column.down, ...column.up]),
  ...game.layout.stock,
  ...game.layout.waste,
]

describe("PA-RN-01 um jogador", () => {
  it("só distribui para 1 jogador", () => {
    expect(pacienciaRules.playerCounts).toEqual([1])
    const two = pacienciaRules.start([SEAT, { ...SEAT, id: "beto" }], SEAT.id, random)
    expect(two).toEqual({ ok: false, error: "PACIENCIA_PLAYER_COUNT" })
    expect(pacienciaRules.start([], SEAT.id, random).ok).toBe(false)
  })

  it("recusa jogada de quem não é o jogador", () => {
    const result = pacienciaRules.play(deal(), "beto", { type: "draw" }, random)
    expect(result).toEqual({ ok: false, error: "NOT_YOUR_TURN" })
  })
})

describe("PA-RN-02 e PA-RN-03 preparação (PA-RF-01)", () => {
  it("usa as 52 cartas, sem repetir", () => {
    expect([...allCards(deal())].sort()).toEqual([...createFullDeck()].sort())
  })

  it("embaralha de novo a cada partida", () => {
    expect(allCards(deal(1))).not.toEqual(allCards(deal(2)))
  })

  it("monta 7 colunas de 1 a 7 cartas, só a última aberta, e monte de 24", () => {
    const { layout } = deal()
    expect(layout.columns.map((column) => column.down.length)).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(layout.columns.map((column) => column.up.length)).toEqual([1, 1, 1, 1, 1, 1, 1])
    expect(layout.stock).toHaveLength(24)
    expect(layout.waste).toEqual([])
    expect(layout.foundations).toEqual({ C: 0, D: 0, H: 0, S: 0 })
  })
})

describe("PA-RN-04 sequência decrescente alternando as cores", () => {
  const game = buildPaciencia({
    columns: [{ up: ["7C"] }, { up: ["8H"] }, { up: ["8S"] }, { up: ["9H"] }],
  })

  it("aceita 7 de paus sobre 8 de copas", () => {
    expect(accept(game, { type: "move", card: "7C", to: 1 }).layout.columns[1]?.up).toEqual([
      "8H",
      "7C",
    ])
  })

  it("recusa mesma cor e salto de número", () => {
    expect(refusal(game, { type: "move", card: "7C", to: 2 })).toBe("COLUMN_SEQUENCE")
    expect(refusal(game, { type: "move", card: "7C", to: 3 })).toBe("COLUMN_SEQUENCE")
  })

  it("trata o ás como a menor carta", () => {
    const low = buildPaciencia({ columns: [{ up: ["AH"] }, { up: ["2S"] }, { up: ["KS"] }] })
    expect(view(low).targets.AH).toEqual(["foundation", 1])
  })
})

describe("PA-RN-05 mover cartas e sequências (PA-RF-02)", () => {
  const game = buildPaciencia({
    columns: [{ up: ["9H", "8C", "7D"] }, { up: ["9D"] }, { up: ["10S"] }],
  })

  it("move a sequência inteira a partir da carta tocada", () => {
    const moved = accept(game, { type: "move", card: "8C", to: 1 })
    expect(moved.layout.columns[0]?.up).toEqual(["9H"])
    expect(moved.layout.columns[1]?.up).toEqual(["9D", "8C", "7D"])
  })

  it("exige que a carta de cima da sequência encaixe no destino", () => {
    expect(refusal(game, { type: "move", card: "7D", to: 1 })).toBe("COLUMN_SEQUENCE")
    expect(refusal(game, { type: "move", card: "8C", to: 2 })).toBe("COLUMN_SEQUENCE")
    expect(accept(game, { type: "move", card: "9H", to: 2 }).layout.columns[2]?.up).toEqual([
      "10S",
      "9H",
      "8C",
      "7D",
    ])
  })

  it("recusa mover para a própria coluna e carta fechada", () => {
    expect(refusal(game, { type: "move", card: "8C", to: 0 })).toBe("ALREADY_THERE")
    const hidden = buildPaciencia({ columns: [{ down: ["QS"], up: ["3D"] }] })
    expect(refusal(hidden, { type: "move", card: "QS", to: 1 })).toBe("CARD_NOT_MOVABLE")
  })
})

describe("PA-RN-06 coluna vazia", () => {
  const game = buildPaciencia({ columns: [{ down: ["2C"], up: ["KH", "QS"] }, { up: ["QD"] }] })

  it("recebe um K com a sequência junto", () => {
    expect(accept(game, { type: "move", card: "KH", to: 2 }).layout.columns[2]?.up).toEqual([
      "KH",
      "QS",
    ])
  })

  it("recusa qualquer outra carta", () => {
    expect(refusal(game, { type: "move", card: "QD", to: 2 })).toBe("COLUMN_NEEDS_KING")
  })

  it("não destaca o K que só trocaria de coluna vazia", () => {
    const bare = buildPaciencia({ columns: [{ up: ["KH"] }] })
    expect(view(bare).targets.KH).toBeUndefined()
    expect(accept(bare, { type: "move", card: "KH", to: 3 }).layout.columns[3]?.up).toEqual(["KH"])
  })
})

describe("PA-RN-07 fundações", () => {
  const game = buildPaciencia({
    columns: [{ up: ["3H", "2S"] }, { up: ["5D"] }],
    waste: ["9C", "AC"],
    foundations: { S: 1, H: 2 },
  })

  it("sobe por naipe a partir da última carta da coluna e do descarte", () => {
    const fromColumn = accept(game, { type: "move", card: "2S", to: "foundation" })
    expect(fromColumn.layout.foundations.S).toBe(2)
    const fromWaste = accept(game, { type: "move", card: "AC", to: "foundation" })
    expect(fromWaste.layout.foundations.C).toBe(1)
    expect(fromWaste.layout.waste).toEqual(["9C"])
  })

  it("recusa carta fora de ordem e sequência inteira", () => {
    expect(refusal(game, { type: "move", card: "5D", to: "foundation" })).toBe("FOUNDATION_ORDER")
    expect(refusal(game, { type: "move", card: "3H", to: "foundation" })).toBe(
      "FOUNDATION_ONE_CARD"
    )
  })

  it("não devolve carta da fundação para a mesa", () => {
    expect(refusal(game, { type: "move", card: "2H", to: 2 })).toBe("CARD_NOT_MOVABLE")
  })
})

describe("PA-RN-08 virar a carta descoberta (PA-RF-05)", () => {
  it("abre a carta fechada quando a última aberta sai", () => {
    const game = buildPaciencia({ columns: [{ down: ["4D", "9S"], up: ["7C"] }, { up: ["8H"] }] })
    const moved = accept(game, { type: "move", card: "7C", to: 1 })
    expect(moved.layout.columns[0]).toEqual({ down: ["4D"], up: ["9S"] })
  })
})

describe("PA-RN-09 e PA-RN-10 monte e descarte (PA-RF-04)", () => {
  const game = buildPaciencia({ stock: ["2C", "5H", "JD"] })

  it("vira uma carta por vez e só a de cima do descarte joga", () => {
    const twice = accept(accept(game, { type: "draw" }), { type: "draw" })
    expect(twice.layout.waste).toEqual(["JD", "5H"])
    expect(view(twice).wasteTop).toBe("5H")
    expect(refusal(twice, { type: "move", card: "JD", to: 0 })).toBe("CARD_NOT_MOVABLE")
  })

  it("recicla na mesma ordem quantas vezes quiser", () => {
    let current: PacienciaGame = game
    for (let cycle = 0; cycle < 3; cycle++) {
      current = accept(accept(accept(current, { type: "draw" }), { type: "draw" }), {
        type: "draw",
      })
      expect(current.layout.waste).toEqual(["JD", "5H", "2C"])
      current = accept(current, { type: "draw" })
      expect(current.layout.stock).toEqual(["2C", "5H", "JD"])
      expect(current.layout.waste).toEqual([])
    }
    expect(current.moveCount).toBe(12)
  })

  it("recusa comprar com monte e descarte vazios", () => {
    expect(refusal(buildPaciencia(), { type: "draw" })).toBe("STOCK_AND_WASTE_EMPTY")
  })
})

describe("PA-RN-11 vitória (PA-RF-06)", () => {
  const almost = buildPaciencia({
    columns: [{ up: ["KS"] }],
    foundations: { C: 13, D: 13, H: 13, S: 12 },
  })

  it("termina na hora quando as 52 cartas chegam às fundações", () => {
    const won = accept(almost, { type: "move", card: "KS", to: "foundation" })
    expect(won.outcome).toBe("won")
    expect(pacienciaRules.isFinished(won)).toBe(true)
    expect(pacienciaRules.winnerIds?.(won)).toEqual([SEAT.id])
    expect(view(won).moves).toEqual({ draw: false, undo: false, complete: false, giveUp: false })
    expect(refusal(won, { type: "undo" })).toBe("GAME_FINISHED")
  })
})

describe("PA-RN-12 sem jogadas que avancem (PA-RF-13)", () => {
  const frozen = buildPaciencia(
    { columns: [{ down: ["2C"], up: ["9D"] }, { up: ["6H"] }], stock: ["4S"] },
    { history: [buildLayout()] }
  )

  it("avisa sem encerrar a partida", () => {
    expect(view(frozen).stuck).toBe(true)
    expect(pacienciaRules.isFinished(frozen)).toBe(false)
    expect(view(frozen).moves.undo).toBe(true)
    expect(view(frozen).moves.giveUp).toBe(true)
  })

  it("não conta ida e volta entre colunas como jogada", () => {
    const loop = buildPaciencia({ columns: [{ up: ["8H", "7C"] }, { up: ["8D"] }] })
    expect(findAdvice(loop.layout)).toBeNull()
  })

  it("não avisa quando uma carta do monte ainda entra na mesa", () => {
    expect(view(buildPaciencia({ columns: [{ up: ["9D"] }], stock: ["8S", "2H"] })).stuck).toBe(
      false
    )
  })

  it("encontra a troca de coluna que libera a fundação", () => {
    const layout = buildLayout({
      columns: [{ up: ["8H", "7C"] }, { up: ["8D"] }],
      foundations: { H: 7 },
    })
    expect(findAdvice(layout)).toEqual({ kind: "move", card: "7C", to: 1, reason: "unblock" })
  })
})

describe("PA-RN-13 cartas fechadas ficam no servidor", () => {
  it("manda só cartas abertas, o topo do descarte e as contagens", () => {
    const game = accept(deal(3), { type: "draw" })
    const serialized = JSON.stringify(pacienciaAdapter.presenter(game)(SEAT.id))
    const hidden = [...game.layout.columns.flatMap((column) => column.down), ...game.layout.stock]
    for (const card of hidden) expect(serialized).not.toContain(`"${card}"`)
    expect(view(game).stockCount).toBe(23)
    expect(view(game).wasteCount).toBe(1)
    expect(serialized).not.toContain("history")
  })
})

describe("PA-RN-14 sem tempo por jogada", () => {
  it("não tem duração e o relógio não muda a mesa", () => {
    const game = deal()
    expect(pacienciaRules.turnDurationMs).toBeNull()
    expect(pacienciaRules.expireTurn(game, random)).toBe(game)
  })
})

describe("PA-RN-15 contador e desfazer (PA-RF-08, PA-RF-09)", () => {
  const start = buildPaciencia({
    columns: [{ down: ["4D"], up: ["7C"] }, { up: ["8H"] }],
    stock: ["2C"],
  })

  it("conta movimento, compra e reciclagem", () => {
    const moved = accept(start, { type: "move", card: "7C", to: 1 })
    const drawn = accept(moved, { type: "draw" })
    expect(accept(drawn, { type: "draw" }).moveCount).toBe(3)
  })

  it("desfaz uma jogada por vez até o início e fecha a carta virada", () => {
    const moved = accept(start, { type: "move", card: "7C", to: 1 })
    const drawn = accept(moved, { type: "draw" })
    const once = accept(drawn, { type: "undo" })
    expect(once.layout).toEqual(moved.layout)
    const twice = accept(once, { type: "undo" })
    expect(twice.layout).toEqual(start.layout)
    expect(twice.layout.columns[0]).toEqual({ down: ["4D"], up: ["7C"] })
    expect(refusal(twice, { type: "undo" })).toBe("NOTHING_TO_UNDO")
  })

  it("desfazer não conta como movimento", () => {
    const undone = accept(accept(start, { type: "draw" }), { type: "undo" })
    expect(undone.moveCount).toBe(1)
  })
})

describe("PA-RN-16 sair descarta a partida", () => {
  it("encerra sem vencedor", () => {
    const left = pacienciaRules.removePlayer(deal(), SEAT.id, random)
    expect(left.outcome).toBe("left")
    expect(pacienciaRules.winnerIds?.(left)).toEqual([])
    expect(pacienciaRules.removePlayer(deal(), "beto", random).outcome).toBeNull()
  })
})

describe("PA-RF-07 desistir", () => {
  it("encerra a partida a qualquer momento, sem vencedor", () => {
    const over = accept(deal(), { type: "giveUp" })
    expect(over.outcome).toBe("gaveUp")
    expect(pacienciaRules.winnerIds?.(over)).toEqual([])
    expect(refusal(over, { type: "draw" })).toBe("GAME_FINISHED")
  })
})

describe("PA-RF-11 completar sozinho", () => {
  const ready = buildPaciencia({
    columns: [{ up: ["KS", "QH"] }],
    waste: ["KH"],
    foundations: { C: 13, D: 13, H: 11, S: 12 },
  })

  it("leva o resto para as fundações e conta cada carta", () => {
    expect(view(ready).moves.complete).toBe(true)
    const won = accept(ready, { type: "complete" })
    expect(won.outcome).toBe("won")
    expect(won.moveCount).toBe(3)
    expect(allCards(won)).toEqual([])
  })

  it("exige monte vazio e nenhuma carta fechada", () => {
    expect(refusal(deal(), { type: "complete" })).toBe("CANNOT_COMPLETE")
    const closed = buildPaciencia({ columns: [{ down: ["2C"], up: ["9S"] }] })
    expect(refusal(closed, { type: "complete" })).toBe("CANNOT_COMPLETE")
  })
})

describe("PA-RF-03 e PA-RF-12 destinos válidos", () => {
  it("lista todos os destinos de cada carta que pode sair", () => {
    const game = buildPaciencia({
      columns: [{ up: ["3S"] }, { up: ["4H"] }, { up: ["4D"] }],
      foundations: { S: 2 },
    })
    expect(view(game).targets["3S"]).toEqual(["foundation", 1, 2])
    expect(view(game).targets["4H"]).toBeUndefined()
  })
})

describe("PA-RF-14 dica", () => {
  const hintOf = (game: PacienciaGame) => pacienciaAdapter.hints(game, SEAT.id).suggestion

  it("prefere levar à fundação e depois virar carta fechada", () => {
    const columns = [
      { down: ["4D" as const], up: ["7C" as const] },
      { up: ["8H" as const] },
      { up: ["AS" as const] },
    ]
    expect(hintOf(buildPaciencia({ columns }))).toMatchObject({
      reason: "foundation",
      sentence: "Leve o ás de espadas para a fundação de espadas.",
    })
    expect(hintOf(buildPaciencia({ columns: columns.slice(0, 2) }))).toMatchObject({
      action: { type: "move", card: "7C", to: 1 },
      reason: "reveal",
      sentence: "Mova o 7 de paus sobre o 8 de copas para virar uma carta fechada.",
    })
  })

  it("sugere o monte sem revelar a carta", () => {
    const game = buildPaciencia({ columns: [{ up: ["9D"] }], stock: ["8S", "2H"] })
    expect(hintOf(game)).toMatchObject({ action: { type: "draw" }, reason: "draw" })
    expect(hintOf(game)?.sentence).not.toContain("8")
  })

  it("aceita no servidor o que sugere", () => {
    const game = deal(11)
    const suggestion = hintOf(game)
    if (!suggestion) return
    expect(pacienciaActionSchema.safeParse(suggestion.action).success).toBe(true)
    expect(play(game, suggestion.action).ok).toBe(true)
  })
})
