"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, LazyMotion, m, MotionConfig } from "framer-motion"
import { Play } from "lucide-react"

import { SuitIcon } from "@/components/game/cards/card-face"
import {
  chapterIndexAt,
  describeDuration,
  formatTimestamp,
  videoCaptions,
  videoPoster,
  videoSource,
} from "@/lib/game/domain/videos"
import type { GameVideo } from "@/lib/game/domain/videos"
import type { Suit } from "@/lib/game/domain/types"
import { useReducedMotionPreference } from "@/lib/game/infrastructure/visual-preferences"
import { cn } from "@/lib/utils"

const loadMotionFeatures = () =>
  import("@/lib/animation/motion-features").then((mod) => mod.default)

const SPRING = { type: "spring", stiffness: 220, damping: 22 } as const

export function VideoPlayer({
  video,
  suit,
  sizes,
  children,
}: {
  video: GameVideo
  suit: Suit | null
  sizes: string
  children?: React.ReactNode
}) {
  const player = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [chapter, setChapter] = useState(0)
  const reducedMotion = useReducedMotionPreference()

  const play = (from?: number) => {
    const element = player.current
    if (!element) return
    if (from !== undefined) element.currentTime = from
    element.play().catch(() => setStarted(false))
  }

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
        <div className="flex flex-col gap-4">
          <div className="group/video relative aspect-video overflow-hidden rounded-2xl bg-felt-abyss shadow-lift ring-1 ring-gold/40">
            <video
              ref={player}
              preload="none"
              playsInline
              controls={started}
              poster={started ? videoPoster(video) : undefined}
              aria-label={video.title}
              onPlay={() => setStarted(true)}
              onTimeUpdate={(event) =>
                setChapter(
                  chapterIndexAt(
                    video.chapters,
                    event.currentTarget.currentTime
                  )
                )
              }
              className="size-full object-cover"
            >
              <source src={videoSource(video)} type="video/mp4" />
              <track
                kind="captions"
                src={videoCaptions(video)}
                srcLang="pt-BR"
                label="Português"
                default
              />
            </video>
            <AnimatePresence>
              {!started && (
                <m.button
                  type="button"
                  onClick={() => play()}
                  aria-label={`Assistir: ${video.title}, ${describeDuration(video.durationSeconds, true)}`}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-gold focus-visible:ring-inset"
                >
                  <Image
                    src={videoPoster(video)}
                    alt=""
                    fill
                    sizes={sizes}
                    className="object-cover transition-transform duration-500 ease-deal group-hover/video:scale-[1.03] motion-reduce:transition-none"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-felt-abyss/80 via-transparent to-transparent" />
                  <m.span
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.95 }}
                    transition={SPRING}
                    className="absolute bottom-3 left-3 flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-gold-foreground shadow-lift sm:bottom-4 sm:left-4 sm:min-h-12 sm:text-base"
                  >
                    <Play aria-hidden className="size-4 fill-current" />
                    Assistir
                  </m.span>
                  <span className="absolute right-3 bottom-3 rounded-full bg-felt-abyss/85 px-3 py-1 text-xs font-semibold text-felt-foreground sm:right-4 sm:bottom-4">
                    {describeDuration(video.durationSeconds)}
                  </span>
                </m.button>
              )}
            </AnimatePresence>
          </div>

          {children}

          <nav aria-label={`Capítulos: ${video.title}`}>
            <ol className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              {video.chapters.map((item, index) => {
                const active = started && index === chapter
                return (
                  <li key={item.time} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => play(item.time)}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-gold",
                        active
                          ? "bg-gold text-gold-foreground"
                          : "bg-felt-deep text-felt-muted hover:bg-felt hover:text-felt-foreground"
                      )}
                    >
                      {suit && (
                        <span
                          aria-hidden
                          className="flex size-5 items-center justify-center rounded-sm bg-playing-card"
                        >
                          <SuitIcon suit={suit} className="size-3" />
                        </span>
                      )}
                      {item.label}
                      <span className="text-xs tabular-nums opacity-70">
                        {formatTimestamp(item.time)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
