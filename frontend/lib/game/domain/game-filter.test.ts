import { describe, expect, it } from "vitest"

import { GAMES } from "@/lib/game/domain/catalog"
import {
  EMPTY_FILTER,
  filterGames,
  isFilterActive,
  playerCountOptions,
  sortByRecent,
} from "@/lib/game/domain/game-filter"

const names = (query: string, players: number | null = null) =>
  filterGames(GAMES, { query, players }).map((game) => game.name)

describe("filterGames", () => {
  it("devolve todos os jogos sem filtro", () => {
    expect(filterGames(GAMES, EMPTY_FILTER)).toHaveLength(GAMES.length)
  })

  it("busca pelo nome sem diferenciar acento nem caixa", () => {
    expect(names("TRES")).toEqual(["Três Trincas"])
    expect(names("  pôker ")).toEqual(["Poker Texas Hold'em"])
    expect(names("xadrez")).toEqual([])
  })

  it("filtra pelo número de jogadores", () => {
    expect(names("", 1)).toEqual(["Blackjack", "Paciência"])
    expect(names("", 6)).not.toContain("Três Trincas")
  })

  it("combina busca e número de jogadores", () => {
    expect(names("truco", 4)).toEqual(["Truco Paulista", "Truco Mineiro"])
    expect(names("truco", 3)).toEqual([])
  })
})

describe("isFilterActive", () => {
  it("ignora espaços e só conta quando há busca ou número", () => {
    expect(isFilterActive(EMPTY_FILTER)).toBe(false)
    expect(isFilterActive({ query: "  ", players: null })).toBe(false)
    expect(isFilterActive({ query: "a", players: null })).toBe(true)
    expect(isFilterActive({ query: "", players: 2 })).toBe(true)
  })
})

describe("playerCountOptions", () => {
  it("lista cada número aceito uma vez, em ordem", () => {
    expect(playerCountOptions(GAMES)).toEqual([1, 2, 3, 4, 5, 6])
  })
})

describe("sortByRecent", () => {
  const ids = (recent: readonly string[]) =>
    sortByRecent(GAMES, recent).map((game) => game.id)

  it("mantém a ordem do catálogo sem histórico", () => {
    expect(ids([])).toEqual(GAMES.map((game) => game.id))
  })

  it("põe os jogos da sala primeiro, do mais recente ao mais antigo", () => {
    const [first, second, third] = ids(["blackjack", "truco-paulista"])
    expect([first, second]).toEqual(["blackjack", "truco-paulista"])
    expect(third).toBe("rouba-monte")
  })

  it("ignora jogos que não estão no catálogo e não repete nenhum", () => {
    const order = ids(["desconhecido", "poker-texas-holdem"])
    expect(order[0]).toBe("poker-texas-holdem")
    expect(new Set(order).size).toBe(GAMES.length)
  })
})
