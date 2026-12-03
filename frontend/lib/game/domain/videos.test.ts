import { existsSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { GAMES } from "@/lib/game/domain/catalog"
import {
  chapterIndexAt,
  describeDuration,
  formatTimestamp,
  GAME_VIDEOS,
  isoDuration,
  SITE_VIDEO,
  videoPoster,
  videoOf,
  videoSource,
} from "@/lib/game/domain/videos"

const ALL_VIDEOS = [SITE_VIDEO, ...Object.values(GAME_VIDEOS)]

describe("catálogo de vídeos", () => {
  it("tem um vídeo para cada jogo do catálogo", () => {
    expect(Object.keys(GAME_VIDEOS).sort()).toEqual(
      GAMES.map((game) => game.id).sort()
    )
    for (const game of GAMES) {
      expect(videoOf(game.id).id).toBe(game.id)
    }
  })

  it.each(ALL_VIDEOS)(
    "$id: capítulos começam em 0 e crescem dentro da duração",
    (video) => {
      const times = video.chapters.map((chapter) => chapter.time)
      expect(times[0]).toBe(0)
      expect([...times].sort((a, b) => a - b)).toEqual(times)
      expect(new Set(times).size).toBe(times.length)
      expect(times.at(-1)).toBeLessThan(video.durationSeconds)
    }
  )

  it.each(ALL_VIDEOS)("$id: arquivo e pôster existem em public", (video) => {
    const publicFile = (path: string) => join(process.cwd(), "public", path)
    expect(existsSync(publicFile(videoSource(video)))).toBe(true)
    expect(existsSync(publicFile(videoPoster(video)))).toBe(true)
  })

  it.each(ALL_VIDEOS)("$id: dura mais de 2 minutos", (video) => {
    expect(video.durationSeconds).toBeGreaterThanOrEqual(120)
  })
})

describe("chapterIndexAt", () => {
  const chapters = [
    { time: 0, label: "A" },
    { time: 10, label: "B" },
    { time: 30, label: "C" },
  ]

  it("escolhe o último capítulo já iniciado", () => {
    expect(chapterIndexAt(chapters, 0)).toBe(0)
    expect(chapterIndexAt(chapters, 9.9)).toBe(0)
    expect(chapterIndexAt(chapters, 10)).toBe(1)
    expect(chapterIndexAt(chapters, 500)).toBe(2)
  })
})

describe("formatação de tempo", () => {
  it("formata marcas de tempo", () => {
    expect(formatTimestamp(0)).toBe("0:00")
    expect(formatTimestamp(69.9)).toBe("1:09")
    expect(formatTimestamp(600)).toBe("10:00")
  })

  it("converte a duração para ISO 8601", () => {
    expect(isoDuration(143)).toBe("PT2M23S")
    expect(isoDuration(120)).toBe("PT2M0S")
  })

  it("descreve duração curta e falada", () => {
    expect(describeDuration(143)).toBe("2 min 23 s")
    expect(describeDuration(120)).toBe("2 min")
    expect(describeDuration(143, true)).toBe("2 minutos e 23 segundos")
    expect(describeDuration(60, true)).toBe("1 minuto")
  })
})
