export type TeamPair = readonly [number, number]

export interface Comeback {
  readonly team: 0 | 1
  readonly deficit: number
}

export const NO_DEFICITS: TeamPair = [0, 0]

export const widenDeficits = (deficits: TeamPair, [first, second]: TeamPair): TeamPair => [
  Math.max(deficits[0], second - first),
  Math.max(deficits[1], first - second),
]

export const comebackOf = (deficits: TeamPair, winner: 0 | 1 | null): Comeback | null =>
  winner === null || deficits[winner] <= 0 ? null : { team: winner, deficit: deficits[winner] }
