import { loadPlayerPreferences } from "@/lib/game/infrastructure/player-preferences"

export const MOTION_OK = "(prefers-reduced-motion: no-preference)"

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

export const prefersReducedMotion = (): boolean =>
  loadPlayerPreferences().reducedMotion ||
  window.matchMedia(REDUCED_MOTION_QUERY).matches
