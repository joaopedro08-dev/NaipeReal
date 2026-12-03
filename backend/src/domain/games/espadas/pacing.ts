import { isFinished } from "./model.js"
import type { EspadasGame } from "./model.js"

export const TRICK_PAUSE_MS = 1200
export const HAND_RESULT_PAUSE_MS = 6000
export const DEAL_PAUSE_MS = 900

export const espadasPauseAfter = (previous: EspadasGame, next: EspadasGame): number => {
  if (isFinished(next) && !isFinished(previous)) {
    return next.endReason === "score" ? HAND_RESULT_PAUSE_MS : 0
  }
  if (next.pending === "collect" && previous.pending !== "collect") return TRICK_PAUSE_MS
  if (next.pending === "nextHand" && previous.pending !== "nextHand") return HAND_RESULT_PAUSE_MS
  return previous.pending === "nextHand" && next.pending === null ? DEAL_PAUSE_MS : 0
}
