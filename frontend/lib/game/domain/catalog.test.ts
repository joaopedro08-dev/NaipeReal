import { describe, expect, it } from "vitest"

import {
  describePlayerCounts,
  describeStartProblem,
  drawProblem,
  gameInfo,
  gamesForPlayers,
  GAMES,
  maxPlayersOf,
} from "@/lib/game/domain/catalog"
import { buildRoom } from "@/lib/game/domain/test-fixtures"
import type { RoomPlayer } from "@/lib/game/domain/types"

const players = (count: number): readonly RoomPlayer[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `p${index}`,
    nickname: `P${index}`,
    connected: true,
  }))

describe("RF-25 catálogo de jogos", () => {
  it("lista os jogos com o número de jogadores", () => {
    expect(GAMES.map((game) => game.id)).toEqual([
      "rouba-monte",
      "truco-paulista",
      "truco-mineiro",
      "tres-trincas",
      "poker-texas-holdem",
      "cacheta",
      "blackjack",
      "mau-mau",
      "espadas",
      "paciencia",
    ])
    expect(describePlayerCounts(gameInfo("paciencia"))).toBe("1 jogador")
    expect(describePlayerCounts(gameInfo("mau-mau"))).toBe("2 a 5 jogadores")
    expect(describePlayerCounts(gameInfo("espadas"))).toBe(
      "2, 4 ou 6 jogadores"
    )
    expect(describePlayerCounts(gameInfo("blackjack"))).toBe("1 a 6 jogadores")
    expect(describePlayerCounts(gameInfo("cacheta"))).toBe("2 a 4 jogadores")
    expect(describePlayerCounts(gameInfo("poker-texas-holdem"))).toBe(
      "2 a 6 jogadores"
    )
    expect(describePlayerCounts(gameInfo("tres-trincas"))).toBe(
      "2 a 4 jogadores"
    )
    expect(describePlayerCounts(gameInfo("rouba-monte"))).toBe(
      "2 a 6 jogadores"
    )
    expect(describePlayerCounts(gameInfo("truco-paulista"))).toBe(
      "2, 4 ou 6 jogadores"
    )
    expect(maxPlayersOf(gameInfo("truco-paulista"))).toBe(6)
  })

  it("explica por que a partida não pode começar", () => {
    expect(describeStartProblem(buildRoom({ players: players(1) }))).toBe(
      "Falta 1 jogador para começar. Rouba Monte aceita 2 a 6 jogadores."
    )
    expect(
      describeStartProblem(
        buildRoom({ gameId: "truco-paulista", players: players(3) })
      )
    ).toBe(
      "Falta 1 jogador para começar. Truco Paulista aceita 2, 4 ou 6 jogadores."
    )
    expect(
      describeStartProblem(
        buildRoom({
          gameId: "truco-paulista",
          players: players(4),
          startProblem: "TEAMS_UNBALANCED",
        })
      )
    ).toBe("Os times precisam ter o mesmo número de jogadores.")
    expect(describeStartProblem(buildRoom({ startProblem: null }))).toBeNull()
  })
})

describe("sorteio de jogos", () => {
  it("só sorteia quando outro jogo além do atual aceita a mesa", () => {
    expect(gamesForPlayers(1).map((game) => game.id)).toEqual([
      "blackjack",
      "paciencia",
    ])
    expect(drawProblem(1, "blackjack")).toBeNull()
    expect(drawProblem(7, "rouba-monte")).toBe(
      "Nenhum jogo aceita essa quantidade de jogadores."
    )
    expect(drawProblem(1, "rouba-monte")).toBeNull()
    expect(drawProblem(2, "rouba-monte")).toBeNull()
    expect(drawProblem(5, "poker-texas-holdem")).toBeNull()
    expect(gamesForPlayers(5).map((game) => game.id)).toEqual([
      "rouba-monte",
      "poker-texas-holdem",
      "blackjack",
      "mau-mau",
    ])
    expect(gamesForPlayers(6).map((game) => game.id)).not.toContain("mau-mau")
  })
})
