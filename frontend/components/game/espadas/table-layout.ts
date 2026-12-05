export interface TableLayout {
  readonly seats: readonly string[]
  readonly center: string
  readonly trick: string
  readonly slots: readonly string[]
  readonly cornerNotes: boolean
}

const BOTTOM = "bottom-0 left-1/2 -translate-x-1/2"
const TOP = "top-0 left-1/2 -translate-x-1/2"
const LEFT = "top-1/2 left-0 -translate-y-1/2"
const RIGHT = "top-1/2 right-0 -translate-y-1/2"

const CROSS_BOX = "h-44 w-full max-w-[11rem] lg:h-48"
const CROSS_CENTER = "col-start-2 row-start-2"
const MINE = "col-start-2 row-start-3 self-end"
const ACROSS = "col-start-2 row-start-1 self-start"

const DUEL: TableLayout = {
  seats: [MINE, ACROSS],
  center: "col-span-3 col-start-1 row-start-2",
  trick: CROSS_BOX,
  slots: [BOTTOM, TOP],
  cornerNotes: true,
}

const PAIRS: TableLayout = {
  seats: [
    MINE,
    "col-start-1 row-start-2 self-center",
    ACROSS,
    "col-start-3 row-start-2 self-center",
  ],
  center: CROSS_CENTER,
  trick: CROSS_BOX,
  slots: [BOTTOM, LEFT, TOP, RIGHT],
  cornerNotes: true,
}

const TRIOS: TableLayout = {
  seats: [
    MINE,
    "col-start-1 row-start-3 self-end",
    "col-start-1 row-start-1 self-start",
    ACROSS,
    "col-start-3 row-start-1 self-start",
    "col-start-3 row-start-3 self-end",
  ],
  center: "col-span-3 col-start-1 row-start-2",
  trick: "h-40 w-[12.5rem] lg:h-44",
  slots: [
    BOTTOM,
    "bottom-0 left-0",
    "top-0 left-0",
    TOP,
    "top-0 right-0",
    "bottom-0 right-0",
  ],
  cornerNotes: false,
}

export const tableLayout = (players: number): TableLayout => {
  if (players === 2) return DUEL
  return players === 6 ? TRIOS : PAIRS
}
