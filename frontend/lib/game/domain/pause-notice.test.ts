import { describe, expect, it } from "vitest"

import { pauseNoticeFor } from "@/lib/game/domain/pause-notice"
import { buildRoom } from "@/lib/game/domain/test-fixtures"

const players = [
  { id: "eu", nickname: "Ana", connected: true },
  { id: "beto", nickname: "Beto", connected: true },
]

describe("aviso de pausa", () => {
  it("avisa quem não é anfitrião que a partida parou e voltou", () => {
    const paused = buildRoom({
      status: "playing",
      hostId: "beto",
      players,
      pausedAt: 1_000,
    })
    expect(pauseNoticeFor(null, paused)).toEqual({
      kind: "paused",
      title: "Beto pausou a partida",
      detail:
        "O relógio da vez parou e ninguém perde a jogada. A mesa volta quando Beto continuar.",
    })
    expect(pauseNoticeFor(1_000, { ...paused, pausedAt: null })).toEqual({
      kind: "resumed",
      title: "Beto retomou a partida",
      detail: "O relógio da vez voltou a correr.",
    })
  })

  it("fala com o anfitrião na primeira pessoa", () => {
    const room = buildRoom({ status: "playing", players, pausedAt: 5 })
    expect(pauseNoticeFor(null, room)?.title).toBe("Você pausou a partida")
    expect(pauseNoticeFor(5, { ...room, pausedAt: null })?.title).toBe(
      "Partida retomada"
    )
  })

  it("fica quieto sem mudança ou fora da partida", () => {
    const room = buildRoom({ status: "playing", players, pausedAt: 5 })
    expect(pauseNoticeFor(5, room)).toBeNull()
    expect(pauseNoticeFor(3, room)).toBeNull()
    expect(pauseNoticeFor(null, { ...room, status: "finished" })).toBeNull()
  })
})
