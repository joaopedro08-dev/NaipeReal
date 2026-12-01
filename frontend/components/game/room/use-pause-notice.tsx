"use client"

import { useEffect, useRef } from "react"
import { Pause, Play } from "lucide-react"
import { toast } from "sonner"

import { pauseNoticeFor } from "@/lib/game/domain/pause-notice"
import type { PauseSnapshot } from "@/lib/game/domain/pause-notice"
import type { RoomState } from "@/lib/game/domain/types"

const PAUSE_TOAST = "pausa-da-partida"

export const usePauseNotice = (room: RoomState | null) => {
  const seen = useRef<(PauseSnapshot & { code: string }) | null>(null)

  useEffect(() => {
    if (!room) return
    const previous = seen.current
    seen.current = {
      code: room.code,
      pausedAt: room.pausedAt,
      pauseEndsAt: room.pauseEndsAt,
    }
    if (!previous || previous.code !== room.code) return
    const notice = pauseNoticeFor(previous, room, Date.now())
    if (!notice) return
    const paused = notice.kind === "paused"
    toast(notice.title, {
      id: PAUSE_TOAST,
      description: notice.detail,
      icon: paused ? (
        <Pause aria-hidden className="size-4 text-gold" />
      ) : (
        <Play aria-hidden className="size-4 text-emerald-300" />
      ),
      duration: paused ? 6000 : 3500,
    })
  }, [room])
}
