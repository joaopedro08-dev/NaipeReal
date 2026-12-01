"use client"

import { useSyncExternalStore } from "react"

import {
  prefersReducedMotion,
  REDUCED_MOTION_QUERY,
} from "@/lib/animation/reduced-motion"

import {
  loadPlayerPreferences,
  subscribeToPreferences,
} from "./player-preferences"

const subscribeToMotion = (listener: () => void): (() => void) => {
  const query = window.matchMedia(REDUCED_MOTION_QUERY)
  const unsubscribe = subscribeToPreferences(listener)
  query.addEventListener("change", listener)
  return () => {
    unsubscribe()
    query.removeEventListener("change", listener)
  }
}

const prefersLargeCards = (): boolean =>
  loadPlayerPreferences().cardSize === "large"

const onServer = (): boolean => false

export const useReducedMotionPreference = (): boolean =>
  useSyncExternalStore(subscribeToMotion, prefersReducedMotion, onServer)

export const useLargeCardsPreference = (): boolean =>
  useSyncExternalStore(subscribeToPreferences, prefersLargeCards, onServer)
