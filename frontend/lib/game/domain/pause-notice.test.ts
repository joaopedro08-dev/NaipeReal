import { describe, expect, it } from "vitest"

import { formatCountdown, pauseNoticeFor } from "@/lib/game/domain/pause-notice"
import type { PauseSnapshot } from "@/lib/game/domain/pause-notice"
import { buildRoom } from "@/lib/game/domain/test-fixtures"

const players = [
  { id: "eu", nickname: "Ana", connected: true },
  { id: "beto", nickname: "Beto", connected: true },
]

const running: PauseSnapshot = { pausedAt: null, pauseEndsAt: null }
const pausedAt = (at: number, endsAt: number): PauseSnapshot => ({
  pausedAt: at,
  pauseEndsAt: endsAt,
})

describe("aviso de pausa", () => {
  it("avisa quem não é anfitrião que a partida parou e voltou", () => {
    const paused = buildRoom({
      status: "playing",
      hostId: "beto",
      players,
      pausedAt: 1_000,
      pauseEndsAt: 301_000,
    })
    expect(pauseNoticeFor(running, paused, 1_000)).toEqual({
      kind: "paused",
      title: "Beto pausou a partida",
      detail:
        "O relógio da vez parou e ninguém perde a jogada. A mesa volta quando Beto continuar. Se ninguém continuar, a partida volta sozinha em 5 minutos.",
    })
    expect(
      pauseNoticeFor(
        pausedAt(1_000, 301_000),
        { ...paused, pausedAt: null, pauseEndsAt: null },
        20_000
      )
    ).toEqual({
      kind: "resumed",
      title: "Beto retomou a partida",
      detail: "O relógio da vez voltou a correr.",
    })
  })

  it("fala com o anfitrião na primeira pessoa", () => {
    const room = buildRoom({
      status: "playing",
      players,
      pausedAt: 5,
      pauseEndsAt: 60_005,
    })
    expect(pauseNoticeFor(running, room, 5)?.title).toBe(
      "Você pausou a partida"
    )
    expect(pauseNoticeFor(running, room, 5)?.detail).toContain("em 1 minuto.")
    expect(
      pauseNoticeFor(
        pausedAt(5, 60_005),
        { ...room, pausedAt: null, pauseEndsAt: null },
        1_000
      )?.title
    ).toBe("Partida retomada")
  })

  it("diz que a partida voltou sozinha ao chegar no limite", () => {
    const room = buildRoom({ status: "playing", players })
    expect(pauseNoticeFor(pausedAt(5, 300_005), room, 300_006)).toEqual({
      kind: "resumed",
      title: "A partida voltou sozinha",
      detail: "A pausa chegou ao limite e o relógio da vez voltou a correr.",
    })
  })

  it("fica quieto sem mudança ou fora da partida", () => {
    const room = buildRoom({
      status: "playing",
      players,
      pausedAt: 5,
      pauseEndsAt: 300_005,
    })
    expect(pauseNoticeFor(pausedAt(5, 300_005), room, 10)).toBeNull()
    expect(pauseNoticeFor(pausedAt(3, 300_003), room, 10)).toBeNull()
    expect(
      pauseNoticeFor(running, { ...room, status: "finished" }, 10)
    ).toBeNull()
  })
})

describe("formatCountdown", () => {
  it("mostra minutos e segundos", () => {
    expect(formatCountdown(272)).toBe("4:32")
    expect(formatCountdown(59.2)).toBe("1:00")
    expect(formatCountdown(5)).toBe("0:05")
    expect(formatCountdown(-3)).toBe("0:00")
  })
})
