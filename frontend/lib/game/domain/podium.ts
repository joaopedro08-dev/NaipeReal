export interface PodiumEntry {
  readonly id: string
  readonly name: string
  readonly score: number
  readonly place: number
  readonly winner: boolean
  readonly mine: boolean
  readonly avatar: {
    readonly playerId: string
    readonly nickname: string
  } | null
  readonly note: string | null
}

export interface ScoreUnit {
  readonly one: string
  readonly many: string
}

export const PODIUM_SIZE = 3

export const placesByScore = <T>(
  items: readonly T[],
  scoreOf: (item: T) => number
): readonly { readonly item: T; readonly place: number }[] => {
  const ranked = [...items].sort(
    (first, second) => scoreOf(second) - scoreOf(first)
  )
  return ranked.map((item) => ({
    item,
    place: ranked.findIndex((other) => scoreOf(other) === scoreOf(item)) + 1,
  }))
}

export const podiumStage = (
  entries: readonly PodiumEntry[]
): readonly PodiumEntry[] => {
  const [first, second, ...rest] = entries.slice(0, PODIUM_SIZE)
  if (!first) return []
  if (!second) return [first]
  return [second, first, ...rest]
}

export const unitFor = (score: number, unit: ScoreUnit): string =>
  score === 1 ? unit.one : unit.many

export const formatScore = (score: number): string =>
  score.toLocaleString("pt-BR")
