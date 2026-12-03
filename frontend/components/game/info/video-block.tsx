import { Clock } from "lucide-react"

import { VideoPlayer } from "@/components/game/info/video-player"
import type { Suit } from "@/lib/game/domain/types"
import { describeDuration } from "@/lib/game/domain/videos"
import type { GameVideo } from "@/lib/game/domain/videos"
import { cn } from "@/lib/utils"

export function VideoBlock({
  video,
  suit,
  sizes,
  className,
}: {
  video: GameVideo
  suit: Suit | null
  sizes: string
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <VideoPlayer video={video} suit={suit} sizes={sizes}>
        <div className="flex flex-col gap-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-heading text-xl font-semibold">
              {video.title}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm text-felt-muted">
              <Clock aria-hidden className="size-3.5" />
              {describeDuration(video.durationSeconds)}
              {video.sizeMegabytes > 0 &&
                `, cerca de ${video.sizeMegabytes} MB`}
            </span>
          </span>
          <span className="max-w-[60ch] text-[0.95rem]/relaxed text-felt-muted">
            {video.summary}
          </span>
        </div>
      </VideoPlayer>
    </div>
  )
}
