import { describe, expect, it } from "vitest"
import { trucoMineiroAdapter } from "../../src/adapters/socket/games/truco/adapter.js"
import type { TrucoStateDto } from "../../src/adapters/socket/games/truco/contract.js"
import { describeTrucoHistory } from "../../src/adapters/socket/games/truco/messages.js"
import type { Card } from "../../src/domain/cards/card.js"
import { expireTruco, playTruco, removeTrucoPlayer } from "../../src/domain/games/truco/actions.js"
import type { TrucoAction } from "../../src/domain/games/truco/actions.js"
import { FIXED_MANILHAS, strengthOf } from "../../src/domain/games/truco/cards.js"
import { computeTrucoHints } from "../../src/domain/games/truco/hints.js"
import { MINEIRO_ID } from "../../src/domain/games/truco/model.js"
import type { TrucoGame } from "../../src/domain/games/truco/model.js"
import { movesOf, toTrucoView } from "../../src/domain/games/truco/player-view.js"
import { trucoMineiroRules } from "../../src/domain/games/truco/rules.js"
import { modeFor, startGame } from "../../src/domain/games/truco/setup.js"
import type { Seat } from "../../src/domain/shared/seat.js"
import { seededRandom, unwrap } from "../support/game-builder.js"
import { buildTruco } from "../support/truco-builder.js"

const random = seededRandom(11)

const act = (game: TrucoGame, playerId: string, action: TrucoAction): TrucoGame =>
  unwrap(playTruco(game, playerId, action, random))

const refusal = (game: TrucoGame, playerId: string, action: TrucoAction) => {
  const result = playTruco(game, playerId, action, random)
  return result.ok ? "aceita" : result.error
}

const play = (card: Card): TrucoAction => ({ type: "play", card })
const cover = (card: Card): TrucoAction => ({ type: "cover", card })

const seatsFor = (count: number): readonly Seat[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `p${index}`,
    nickname: `P${index}`,
    team: index % 2,
  }))

const duel = (
  a: readonly Card[],
  b: readonly Card[],
  scores: readonly [number, number] = [0, 0],
  mode: TrucoGame["hand"]["mode"] = "normal"
) =>
  buildTruco({
    variant: "mineiro",
    players: { a: { team: 0, hand: a }, b: { team: 1, hand: b } },
    scores,
    hand: { mode, elevenDeciderId: mode === "eleven" ? "a" : null },
  })

const foursome = (scores: readonly [number, number], mode: TrucoGame["hand"]["mode"]) =>
  buildTruco({
    variant: "mineiro",
    players: {
      a: { team: 0, hand: ["4C", "5H", "6H"] },
      b: { team: 1, hand: ["QH", "JH", "KH"] },
      c: { team: 0, hand: ["2H", "3H", "AH"] },
      d: { team: 1, hand: ["5D", "6D", "QD"] },
    },
    scores,
    hand: { mode, elevenDeciderId: mode === "eleven" ? "a" : null },
  })

describe("TM-RN-01 jogadores e times", () => {
  it("aceita 2, 4 e 6 jogadores em dois times", () => {
    expect(trucoMineiroRules.id).toBe(MINEIRO_ID)
    expect(trucoMineiroRules.playerCounts).toEqual([2, 4, 6])
    expect(trucoMineiroRules.teamCount).toBe(2)
    for (const count of [2, 4, 6]) {
      expect(trucoMineiroRules.start(seatsFor(count), "p0", random).ok).toBe(true)
    }
    for (const count of [3, 5]) {
      expect(startGame(seatsFor(count), "p0", random, "mineiro")).toEqual({
        ok: false,
        error: "INVALID_PLAYER_COUNT",
      })
    }
  })
})

describe("TM-RN-02 distribuição sem vira", () => {
  it("dá 3 cartas diferentes a cada um e não vira carta", () => {
    const game = unwrap(startGame(seatsFor(6), "p0", random, "mineiro"))
    const cards = game.players.flatMap((player) => player.hand)
    expect(game.hand.vira).toBeNull()
    expect(game.hand.manilha).toBeNull()
    expect(new Set(cards).size).toBe(18)
    expect(cards.some((card) => /^(8|9|10)/.test(card))).toBe(false)
  })
})

describe("TM-RN-03 manilhas fixas", () => {
  it("ordena zap, copas, espadilha e pica-fumo acima das demais", () => {
    expect(FIXED_MANILHAS).toEqual(["7D", "AS", "7H", "4C"])
    const ascending: readonly Card[] = [
      "4H",
      "5C",
      "6D",
      "7S",
      "QH",
      "JC",
      "KS",
      "AH",
      "2D",
      "3C",
      "7D",
      "AS",
      "7H",
      "4C",
    ]
    const strengths = ascending.map((card) => strengthOf(card, null))
    expect(strengths).toEqual([...strengths].sort((a, b) => a - b))
    expect(new Set(strengths).size).toBe(ascending.length)
  })

  it("empata cartas comuns de mesmo valor, sem olhar o naipe", () => {
    expect(strengthOf("7S", null)).toBe(strengthOf("7C", null))
    expect(strengthOf("4H", null)).toBe(strengthOf("4D", null))
    expect(strengthOf("AH", null)).toBe(strengthOf("AC", null))
  })
})

describe("TM-RN-08 carta encoberta", () => {
  const afterFirst = () => {
    const game = duel(["3H", "5H", "6H"], ["2H", "QH", "JH"])
    return act(act(game, "a", play("3H")), "b", play("2H"))
  }

  it("não vale na primeira rodada", () => {
    expect(refusal(duel(["3H", "5H", "6H"], ["2H"]), "a", cover("5H"))).toBe("COVER_NOT_ALLOWED")
  })

  it("perde para qualquer carta aberta", () => {
    const covered = act(afterFirst(), "a", cover("6H"))
    const done = act(covered, "b", play("QH"))
    expect(done.lastRound?.winnerId).toBe("b")
  })

  it("empata a rodada quando todas estão encobertas", () => {
    const done = act(act(afterFirst(), "a", cover("6H")), "b", cover("JH"))
    expect(done.lastRound?.result).toBe("tie")
  })

  it("vale depois de um truco aceito", () => {
    const raised = act(afterFirst(), "a", { type: "raise" })
    const accepted = act(raised, "b", { type: "accept" })
    expect(movesOf(accepted, "a").cover).toBe(true)
    expect(refusal(accepted, "a", cover("6H"))).toBe("aceita")
  })

  it("nunca é revelada ao adversário, nem depois da mão nem no histórico", () => {
    const covered = act(afterFirst(), "a", cover("6H"))
    const ended = act(covered, "b", play("QH"))
    const view = toTrucoView(ended, "b")
    expect(view.lastRound?.table.find((entry) => entry.playerId === "a")?.card).toBeNull()
    const closed = act(act(ended, "b", play("JH")), "a", play("5H"))
    expect(closed.lastHand).not.toBeNull()
    const { lastHand, lastRound } = trucoMineiroAdapter.presenter(closed)("b") as TrucoStateDto
    expect(JSON.stringify([lastHand, lastRound])).not.toContain('"6H"')
    expect(describeTrucoHistory(closed, 50).join(" ")).not.toContain("6 de copas")
  })
})

describe("TM-RN-12 mão de dez", () => {
  it("começa quando só um time tem 10 ou mais", () => {
    expect(modeFor([10, 4], "mineiro")).toBe("eleven")
    expect(modeFor([3, 11], "mineiro")).toBe("eleven")
    expect(modeFor([9, 9], "mineiro")).toBe("normal")
    expect(modeFor([10, 4])).toBe("normal")
  })

  it("mostra as cartas do parceiro só ao time que decide", () => {
    for (const scores of [
      [10, 4],
      [11, 4],
    ] as const) {
      const game = foursome(scores, "eleven")
      expect(toTrucoView(game, "a").partnerHands).toEqual([
        { playerId: "c", cards: ["2H", "3H", "AH"] },
      ])
      expect(toTrucoView(game, "b").partnerHands).toEqual([])
    }
  })

  it("vale 3 pontos para quem joga e não aceita pedidos", () => {
    const accepted = act(foursome([10, 4], "eleven"), "a", { type: "accept" })
    expect(accepted.hand.stake).toBe(3)
    expect(refusal(accepted, "a", { type: "raise" })).toBe("RAISE_NOT_ALLOWED")
  })

  it("dá 1 ponto aos adversários quando o time corre", () => {
    const ran = act(foursome([10, 4], "eleven"), "a", { type: "run" })
    expect(ran.scores).toEqual([10, 5])
  })
})

describe("TM-RN-13 mão de ferro", () => {
  it("esconde as cartas e dá a partida a quem vencer a mão", () => {
    expect(modeFor([10, 11], "mineiro")).toBe("iron")
    const game = duel(["4C", "7H", "AS"], ["4H", "5H", "6H"], [10, 10], "iron")
    expect(toTrucoView(game, "a").hand).toEqual([])
    const first = act(act(game, "a", { type: "playBlind", slot: 0 }), "b", {
      type: "playBlind",
      slot: 0,
    })
    const second = act(act(first, "a", { type: "playBlind", slot: 0 }), "b", {
      type: "playBlind",
      slot: 0,
    })
    expect(second.winnerTeam).toBe(0)
    expect(second.endReason).toBe("score")
    expect(second.scores).toEqual([12, 10])
    expect(second.lastHand?.points).toBe(2)
  })

  it("dá a partida ao adversário de quem corre", () => {
    const game = duel(["4C", "7H", "AS"], ["4H", "5H", "6H"], [10, 11], "iron")
    const ran = act(game, "a", { type: "run" })
    expect(ran.winnerTeam).toBe(1)
    expect(ran.scores).toEqual([10, 12])
  })

  it("repete a mão de ferro quando as três rodadas empatam", () => {
    let game = duel(["5H", "6H", "QH"], ["5C", "6C", "QC"], [10, 10], "iron")
    for (let round = 0; round < 3; round++) {
      game = act(act(game, "a", { type: "playBlind", slot: 0 }), "b", {
        type: "playBlind",
        slot: 0,
      })
    }
    expect(game.scores).toEqual([10, 10])
    expect(game.hand.mode).toBe("iron")
    expect(game.winnerTeam).toBeNull()
  })
})

describe("TM-RN-14 fim da partida", () => {
  it("limita o placar a 12 pontos", () => {
    const game = duel(["4C", "7H", "AS"], ["4H", "5H", "6H"], [10, 4], "eleven")
    const accepted = act(game, "a", { type: "accept" })
    const first = act(act(accepted, "a", play("4C")), "b", play("4H"))
    const done = act(act(first, "a", play("7H")), "b", play("5H"))
    expect(done.scores).toEqual([12, 4])
    expect(done.winnerTeam).toBe(0)
  })
})

describe("TM-RN-16 saída", () => {
  it("faz o time de quem saiu perder", () => {
    const left = removeTrucoPlayer(foursome([3, 4], "normal"), "c")
    expect(left.winnerTeam).toBe(1)
    expect(left.endReason).toBe("abandoned")
  })
})

describe("TM-RN-17 tempo esgotado", () => {
  it("joga sempre uma carta aberta", () => {
    const game = duel(["3H", "5H", "6H"], ["2H", "QH", "JH"])
    const expired = expireTruco(game, random)
    expect(expired.hand.table[0]?.covered).toBe(false)
  })

  it("corre do pedido e da mão de dez", () => {
    const raised = act(duel(["3H"], ["2H"]), "a", { type: "raise" })
    expect(expireTruco(raised, random).scores).toEqual([1, 0])
    expect(expireTruco(foursome([10, 4], "eleven"), random).scores).toEqual([10, 5])
  })
})

describe("TM-RF-13 histórico", () => {
  it("conta pedidos, cartas encobertas e quem correu", () => {
    const game = duel(["3H", "5H", "6H"], ["2H", "QH", "JH"])
    const first = act(act(game, "a", play("3H")), "b", play("2H"))
    const covered = act(first, "a", cover("6H"))
    const raised = act(covered, "b", { type: "raise" })
    const ran = act(raised, "a", { type: "run" })
    const history = describeTrucoHistory(ran, 50).join(" | ")
    expect(history).toContain("A jogou uma carta encoberta")
    expect(history).toContain("B pediu truco")
    expect(history).toContain("A correu")
  })

  it("anuncia a mão sem citar vira", () => {
    const game = unwrap(startGame(seatsFor(2), "p0", random, "mineiro"))
    expect(describeTrucoHistory(game, 50)).toEqual(["Mão 1: cartas dadas"])
  })
})

describe("TM-RF-14 e TM-RF-15 régua e dicas", () => {
  it("mostra as quatro manilhas fixas no topo de 14 níveis", () => {
    const game = duel(["4C", "7S", "4H"], ["2H"])
    const hints = computeTrucoHints(toTrucoView(game, "a"))
    expect(hints.manilha).toBeNull()
    expect(hints.manilhas).toEqual(["7D", "AS", "7H", "4C"])
    expect(hints.order.length + hints.manilhas.length).toBe(14)
    expect(hints.hand).toEqual([
      { card: "4C", position: 14, manilha: true },
      { card: "7S", position: 4, manilha: false },
      { card: "4H", position: 1, manilha: false },
    ])
  })

  it("sugere encobrir quando nenhuma carta ganha a rodada", () => {
    const game = duel(["3H", "5H", "6H"], ["2H", "4C", "JH"])
    const first = act(act(game, "a", play("3H")), "b", play("2H"))
    const passed = act(first, "a", play("5H"))
    const third = act(passed, "b", play("JH"))
    const led = act(third, "b", play("4C"))
    const hints = trucoMineiroAdapter.hints(led, "a")
    expect(hints.kind).toBe(MINEIRO_ID)
    expect(hints.suggestions[0]).toEqual({
      action: { type: "cover", card: "6H" },
      sentence: "Nenhuma carta sua ganha esta rodada: encubra o 6 de copas e não mostre o jogo.",
    })
  })
})
