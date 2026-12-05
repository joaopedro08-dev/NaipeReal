import { describe, expect, it } from "vitest"
import type { Card } from "../../src/domain/cards/card.js"
import {
  expireEspadas,
  playEspadas,
  removeEspadasPlayer,
  timeoutCardOf,
} from "../../src/domain/games/espadas/actions.js"
import type { EspadasAction } from "../../src/domain/games/espadas/actions.js"
import { isFinished } from "../../src/domain/games/espadas/model.js"
import type { EspadasGame } from "../../src/domain/games/espadas/model.js"
import {
  espadasPauseAfter,
  HAND_RESULT_PAUSE_MS,
  TRICK_PAUSE_MS,
} from "../../src/domain/games/espadas/pacing.js"
import { toEspadasView } from "../../src/domain/games/espadas/player-view.js"
import { espadasRules } from "../../src/domain/games/espadas/rules.js"
import { startGame } from "../../src/domain/games/espadas/setup.js"
import { trickWinner } from "../../src/domain/games/espadas/tricks.js"
import { seededRandom, unwrap } from "../support/game-builder.js"
import { allEspadasCards, buildEspadas } from "../support/espadas-builder.js"

const random = seededRandom(7)

const seats = (teams: readonly (number | null)[]) =>
  teams.map((team, index) => ({ id: `p${index}`, nickname: `P${index}`, team }))

const act = (game: EspadasGame, playerId: string, action: EspadasAction) =>
  playEspadas(game, playerId, action)

const refusal = (game: EspadasGame, playerId: string, action: EspadasAction): string => {
  const result = act(game, playerId, action)
  if (result.ok) throw new Error("esperava recusa")
  return result.error
}

const play = (card: Card): EspadasAction => ({ type: "play", card })
const bid = (amount: number): EspadasAction => ({ type: "bid", amount })

describe("ES-RF-02 início da partida (AC-01)", () => {
  it("distribui 13 cartas a cada um, com os parceiros em frente", () => {
    const game = unwrap(startGame(seats([0, 1, 0, 1]), "p0", random))
    expect(game.players.map((player) => player.hand.length)).toEqual([13, 13, 13, 13])
    expect(new Set(allEspadasCards({ ...game, played: [] })).size).toBe(52)
    expect(game.players.map((player) => player.team)).toEqual([0, 1, 0, 1])
    expect(game.phase).toBe("bidding")
    expect(game.currentPlayerId).toBe("p0")
    expect(game.dealerId).toBe("p3")
  })

  it("intercala as duplas mesmo quando a ordem de entrada é diferente", () => {
    const game = unwrap(startGame(seats([0, 0, 1, 1]), "p0", random))
    expect(game.players.map((player) => player.team)).toEqual([0, 1, 0, 1])
    expect(game.players.map((player) => player.id)).toEqual(["p0", "p2", "p1", "p3"])
  })

  it("recusa 3 ou 5 jogadores e duplas desiguais", () => {
    expect(startGame(seats([0, 1, 0]), "p0", random)).toEqual({
      ok: false,
      error: "ESPADAS_PLAYER_COUNT",
    })
    expect(startGame(seats([0, 1, 0, 1, 0]), "p0", random)).toEqual({
      ok: false,
      error: "ESPADAS_PLAYER_COUNT",
    })
    expect(startGame(seats([0, 0, 0, 1]), "p0", random)).toEqual({
      ok: false,
      error: "INVALID_TEAMS",
    })
    expect(startGame(seats([null, null, null, null]), "p0", random)).toEqual({
      ok: false,
      error: "INVALID_TEAMS",
    })
  })

  it("anuncia as regras do formato", () => {
    expect(espadasRules.playerCounts).toEqual([2, 4, 6])
    expect(espadasRules.teamCount).toBe(2)
    expect(espadasRules.turnDurationMs).toBe(30_000)
  })
})

describe("ES-RN-04 lances (AC-02)", () => {
  const bidding = () => buildEspadas({ phase: "bidding", currentPlayerId: "p0", dealerId: "p3" })

  it("aceita lances de 0 a 13 na vez e passa a vez adiante", () => {
    const first = unwrap(act(bidding(), "p0", bid(0)))
    expect(first.players[0]?.bid).toBe(0)
    expect(first.currentPlayerId).toBe("p1")
    const last = unwrap(act(first, "p1", bid(13)))
    expect(last.players[1]?.bid).toBe(13)
  })

  it("recusa fora da vez, lance de 14, negativo e não inteiro sem mudar o estado", () => {
    const game = bidding()
    expect(refusal(game, "p1", bid(3))).toBe("NOT_YOUR_TURN")
    expect(refusal(game, "p0", bid(14))).toBe("BID_OUT_OF_RANGE")
    expect(refusal(game, "p0", bid(-1))).toBe("BID_OUT_OF_RANGE")
    expect(refusal(game, "p0", bid(2.5))).toBe("BID_OUT_OF_RANGE")
    expect(game.players.every((player) => player.bid === null)).toBe(true)
  })

  it("depois do quarto lance começa o jogo e quem vem depois do carteador abre", () => {
    let game = bidding()
    for (const id of ["p0", "p1", "p2", "p3"]) game = unwrap(act(game, id, bid(3)))
    expect(game.phase).toBe("playing")
    expect(game.currentPlayerId).toBe("p0")
  })

  it("recusa lance na fase de jogo e carta na fase de lances", () => {
    expect(refusal(buildEspadas({ players: { p0: { hand: ["2C"] } } }), "p0", bid(3))).toBe(
      "WRONG_PHASE"
    )
    expect(
      refusal(
        buildEspadas({ phase: "bidding", players: { p0: { hand: ["2C"] } } }),
        "p0",
        play("2C")
      )
    ).toBe("WRONG_PHASE")
  })
})

describe("ES-RN-07 e ES-RN-08 seguir o naipe e espadas quebradas", () => {
  it("obriga a seguir o naipe puxado (AC-03)", () => {
    const game = buildEspadas({
      currentPlayerId: "p1",
      trick: [{ playerId: "p0", card: "5H" }],
      players: { p1: { hand: ["2C", "9H", "AS"] } },
    })
    expect(refusal(game, "p1", play("2C"))).toBe("MUST_FOLLOW_SUIT")
    expect(refusal(game, "p1", play("AS"))).toBe("MUST_FOLLOW_SUIT")
    expect(act(game, "p1", play("9H")).ok).toBe(true)
  })

  it("sem o naipe, joga qualquer carta, inclusive espada para cortar (EB-02)", () => {
    const game = buildEspadas({
      currentPlayerId: "p1",
      trick: [{ playerId: "p0", card: "5H" }],
      players: { p1: { hand: ["2C", "3S"] } },
    })
    const cut = unwrap(act(game, "p1", play("3S")))
    expect(cut.spadesBroken).toBe(true)
    expect(cut.events.map((event) => event.type)).toContain("spadesBroken")
    expect(act(game, "p1", play("2C")).ok).toBe(true)
  })

  it("descartar uma espada em vaza de outro naipe também quebra as espadas (EB-03)", () => {
    const game = buildEspadas({
      currentPlayerId: "p1",
      trick: [{ playerId: "p0", card: "5H" }],
      players: { p1: { hand: ["2S", "3C"] } },
    })
    expect(unwrap(act(game, "p1", play("2S"))).spadesBroken).toBe(true)
  })

  it("não deixa abrir com espada antes de quebrá-las (AC-04)", () => {
    const game = buildEspadas({ players: { p0: { hand: ["AS", "2C"] } } })
    expect(refusal(game, "p0", play("AS"))).toBe("SPADES_NOT_BROKEN")
    expect(act(game, "p0", play("2C")).ok).toBe(true)
  })

  it("libera abrir com espada quando só restam espadas (EB-01)", () => {
    const game = buildEspadas({ players: { p0: { hand: ["AS", "2S"] } } })
    expect(act(game, "p0", play("AS")).ok).toBe(true)
  })

  it("libera abrir com espada depois de quebradas", () => {
    const game = buildEspadas({
      spadesBroken: true,
      players: { p0: { hand: ["AS", "2C"] } },
    })
    expect(act(game, "p0", play("AS")).ok).toBe(true)
  })

  it("recusa carta fora da mão e fora da vez, sem alterar o estado", () => {
    const game = buildEspadas({ players: { p0: { hand: ["2C"] }, p1: { hand: ["3C"] } } })
    expect(refusal(game, "p0", play("3C"))).toBe("CARD_NOT_IN_HAND")
    expect(refusal(game, "p1", play("3C"))).toBe("NOT_YOUR_TURN")
    expect(game.players[0]?.hand).toEqual(["2C"])
  })

  it("recusa o segundo toque na mesma carta (EB-14)", () => {
    const game = buildEspadas({ players: { p0: { hand: ["2C", "3C"] } } })
    const next = unwrap(act(game, "p0", play("2C")))
    expect(refusal(next, "p0", play("2C"))).toBe("NOT_YOUR_TURN")
  })
})

describe("ES-RN-09 quem vence a vaza (AC-05, EB-04)", () => {
  it("a maior espada vence", () => {
    expect(
      trickWinner([
        { playerId: "p0", card: "AH" },
        { playerId: "p1", card: "2S" },
        { playerId: "p2", card: "KH" },
        { playerId: "p3", card: "9S" },
      ])
    ).toBe("p3")
  })

  it("sem espadas, vence a maior do naipe puxado e ignora outros naipes", () => {
    expect(
      trickWinner([
        { playerId: "p0", card: "5H" },
        { playerId: "p1", card: "AC" },
        { playerId: "p2", card: "QH" },
        { playerId: "p3", card: "3D" },
      ])
    ).toBe("p2")
  })

  it("o Ás é a carta mais alta", () => {
    expect(
      trickWinner([
        { playerId: "p0", card: "KD" },
        { playerId: "p1", card: "AD" },
        { playerId: "p2", card: "2D" },
        { playerId: "p3", card: "QD" },
      ])
    ).toBe("p1")
  })
})

describe("ES-RF-20 e ES-RN-19 passos automáticos", () => {
  const lastCardOfTrick = () =>
    buildEspadas({
      currentPlayerId: "p3",
      trick: [
        { playerId: "p0", card: "5H" },
        { playerId: "p1", card: "KH" },
        { playerId: "p2", card: "2H" },
      ],
      played: ["5H", "KH", "2H"],
      players: {
        p0: { hand: ["3C"] },
        p1: { hand: ["4C"] },
        p2: { hand: ["6C"] },
        p3: { hand: ["9H", "7C"] },
      },
    })

  it("a quarta carta deixa a vaza na mesa e agenda o passo automático", () => {
    const before = lastCardOfTrick()
    const after = unwrap(act(before, "p3", play("9H")))
    expect(after.trick).toHaveLength(4)
    expect(after.pending).toBe("collect")
    expect(espadasRules.turnOf(after)).toEqual({
      number: before.step + 1,
      playerId: "p3",
      automatic: true,
    })
    expect(espadasPauseAfter(before, after)).toBe(TRICK_PAUSE_MS)
    expect(refusal(after, "p0", play("3C"))).toBe("TABLE_MOVING")
  })

  it("o passo automático recolhe a vaza e quem ganhou abre a próxima", () => {
    const placed = unwrap(act(lastCardOfTrick(), "p3", play("9H")))
    const collected = expireEspadas(placed, random)
    expect(collected.trick).toEqual([])
    expect(collected.pending).toBeNull()
    expect(collected.currentPlayerId).toBe("p1")
    expect(collected.players[1]?.tricks).toBe(1)
    expect(collected.lastTrick?.winnerId).toBe("p1")
    expect(collected.step).toBe(placed.step + 1)
    expect(espadasRules.turnOf(collected).automatic).toBe(false)
  })

  it("a 13ª vaza fecha a mão, mostra o resultado e depois distribui outra", () => {
    const finalTrick = buildEspadas({
      currentPlayerId: "p3",
      trick: [
        { playerId: "p0", card: "5H" },
        { playerId: "p1", card: "KH" },
        { playerId: "p2", card: "2H" },
      ],
      played: ["5H", "KH", "2H"],
      players: {
        p0: { bid: 3, tricks: 4 },
        p1: { bid: 4, tricks: 3 },
        p2: { bid: 3, tricks: 2 },
        p3: { bid: 2, tricks: 3, hand: ["9H"] },
      },
    })
    const placed = unwrap(act(finalTrick, "p3", play("9H")))
    const closed = expireEspadas(placed, random)
    expect(closed.pending).toBe("nextHand")
    expect(closed.lastHand?.teams[0].contract).toBe(6)
    expect(closed.lastHand?.teams[0].contractTricks).toBe(6)
    expect(closed.lastHand?.teams[1].contract).toBe(6)
    expect(closed.lastHand?.teams[1].contractTricks).toBe(7)
    expect(closed.scores).toEqual([60, 61])
    expect(espadasPauseAfter(placed, closed)).toBe(HAND_RESULT_PAUSE_MS)
    expect(refusal(closed, "p0", bid(3))).toBe("TABLE_MOVING")

    const dealt = expireEspadas(closed, random)
    expect(dealt.handNumber).toBe(2)
    expect(dealt.phase).toBe("bidding")
    expect(dealt.dealerId).toBe("p0")
    expect(dealt.currentPlayerId).toBe("p1")
    expect(dealt.players.map((player) => player.hand.length)).toEqual([13, 13, 13, 13])
    expect(dealt.players.every((player) => player.bid === null && player.tricks === 0)).toBe(true)
    expect(dealt.spadesBroken).toBe(false)
    expect(dealt.scores).toEqual([60, 61])
  })
})

describe("ES-RN-14 fim da partida (AC-10, EB-10)", () => {
  const lastTrickGame = (scores: readonly [number, number]) =>
    buildEspadas({
      currentPlayerId: "p3",
      scores,
      trick: [
        { playerId: "p0", card: "5H" },
        { playerId: "p1", card: "KH" },
        { playerId: "p2", card: "2H" },
      ],
      played: ["5H", "KH", "2H"],
      players: {
        p0: { bid: 3, tricks: 4 },
        p1: { bid: 4, tricks: 3 },
        p2: { bid: 3, tricks: 2 },
        p3: { bid: 2, tricks: 3, hand: ["9H"] },
      },
    })

  const closeHand = (game: EspadasGame) =>
    expireEspadas(unwrap(act(game, "p3", play("9H"))), random)

  it("a dupla que chega a 300 vence e os dois jogadores constam como vencedores", () => {
    const closed = closeHand(lastTrickGame([250, 100]))
    expect(isFinished(closed)).toBe(true)
    expect(closed.winnerTeam).toBe(0)
    expect(espadasRules.winnerIds?.(closed)).toEqual(["p0", "p2"])
    expect(refusal(closed, "p0", bid(1))).toBe("GAME_FINISHED")
  })

  it("duas duplas acima de 300 decidem pela maior pontuação", () => {
    const closed = closeHand(lastTrickGame([245, 300]))
    expect(closed.winnerTeam).toBe(1)
  })

  it("empate acima de 300 pede mais uma mão", () => {
    const closed = closeHand(lastTrickGame([300, 299]))
    expect(isFinished(closed)).toBe(false)
    expect(closed.pending).toBe("nextHand")
  })
})

describe("ES-RN-17 estouro do tempo (EB-12, EB-13, AC-12)", () => {
  it("na fase de lances dá lance 1 e registra o estouro", () => {
    const game = buildEspadas({ phase: "bidding" })
    const next = expireEspadas(game, random)
    expect(next.players[0]?.bid).toBe(1)
    expect(next.events.map((event) => event.type)).toEqual(["timedOut", "bid"])
    expect(next.step).toBe(game.step + 1)
  })

  it("na fase de jogo joga a menor carta permitida, preferindo não-espada", () => {
    const game = buildEspadas({
      spadesBroken: true,
      players: { p0: { hand: ["AS", "2S", "KD", "9C", "QH"] } },
    })
    const next = expireEspadas(game, random)
    expect(next.trick).toEqual([{ playerId: "p0", card: "9C" }])
  })

  it("com só espadas joga a menor espada", () => {
    const game = buildEspadas({ players: { p0: { hand: ["AS", "5S", "QS"] } } })
    expect(expireEspadas(game, random).trick).toEqual([{ playerId: "p0", card: "5S" }])
  })

  it("com uma única carta permitida, joga essa carta", () => {
    const game = buildEspadas({
      currentPlayerId: "p1",
      trick: [{ playerId: "p0", card: "5H" }],
      players: { p1: { hand: ["KH", "2C", "3C"] } },
    })
    expect(expireEspadas(game, random).trick.at(-1)).toEqual({ playerId: "p1", card: "KH" })
  })

  it("escolhe a menor carta entre as permitidas", () => {
    expect(timeoutCardOf(["AD", "2D", "9H"], ["AD", "2D"])).toBe("2D")
  })
})

describe("ES-RN-18 saída de jogador (EB-15, AC-13)", () => {
  it("quem sai encerra a partida por abandono e a dupla adversária vence", () => {
    const game = buildEspadas({ players: { p0: { hand: ["2C"] } } })
    const left = removeEspadasPlayer(game, "p1")
    expect(isFinished(left)).toBe(true)
    expect(left.endReason).toBe("abandoned")
    expect(left.winnerTeam).toBe(0)
    expect(espadasRules.winnerIds?.(left)).toEqual(["p0", "p2"])
  })

  it("sair no meio da vaza também encerra", () => {
    const game = buildEspadas({
      currentPlayerId: "p2",
      trick: [
        { playerId: "p0", card: "5H" },
        { playerId: "p1", card: "KH" },
      ],
    })
    expect(removeEspadasPlayer(game, "p2").winnerTeam).toBe(1)
  })
})

describe("ES-RN-16 visibilidade (AC-11)", () => {
  it("cada jogador recebe só a própria mão e as jogadas públicas", () => {
    const game = buildEspadas({
      players: { p0: { hand: ["2C"] }, p1: { hand: ["3C"] } },
      trick: [{ playerId: "p3", card: "4D" }],
      played: ["4D"],
    })
    const view = toEspadasView(game, "p0")
    expect(view.hand).toEqual(["2C"])
    expect(JSON.stringify(view)).not.toContain('"3C"')
    expect(view.players.find((player) => player.id === "p1")?.handSize).toBe(1)
    expect(view.trick).toEqual([{ playerId: "p3", card: "4D" }])
  })

  it("só indica as cartas jogáveis a quem tem a vez", () => {
    const game = buildEspadas({
      currentPlayerId: "p0",
      players: { p0: { hand: ["AS", "2C"] }, p1: { hand: ["3C"] } },
    })
    expect(toEspadasView(game, "p0").moves.play).toEqual(["2C"])
    expect(toEspadasView(game, "p1").moves).toEqual({ bid: false, play: [] })
  })
})
