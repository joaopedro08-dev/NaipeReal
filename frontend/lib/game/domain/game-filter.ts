import type { GameInfo } from "@/lib/game/domain/catalog"

export interface GameFilter {
  readonly query: string
  readonly players: number | null
}

export const EMPTY_FILTER: GameFilter = { query: "", players: null }

const normalize = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()

export const isFilterActive = ({ query, players }: GameFilter): boolean =>
  normalize(query) !== "" || players !== null

export const filterGames = (
  games: readonly GameInfo[],
  { query, players }: GameFilter
): readonly GameInfo[] => {
  const needle = normalize(query)
  return games.filter(
    (game) =>
      (players === null || game.playerCounts.includes(players)) &&
      (needle === "" || normalize(game.name).includes(needle))
  )
}

export const sortByRecent = (
  games: readonly GameInfo[],
  recent: readonly string[]
): readonly GameInfo[] => {
  const rank = (game: GameInfo): number => {
    const index = recent.indexOf(game.id)
    return index === -1 ? recent.length : index
  }
  return [...games].sort((a, b) => rank(a) - rank(b))
}

export const playerCountOptions = (
  games: readonly GameInfo[]
): readonly number[] =>
  [...new Set(games.flatMap((game) => game.playerCounts))].sort((a, b) => a - b)
