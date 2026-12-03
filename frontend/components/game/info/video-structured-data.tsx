import {
  GAME_VIDEOS,
  isoDuration,
  SITE_VIDEO,
  VIDEO_UPLOAD_DATE,
  videoPoster,
  videoSource,
} from "@/lib/game/domain/videos"
import { SITE_URL } from "@/lib/site"

const VIDEOS = [SITE_VIDEO, ...Object.values(GAME_VIDEOS)]

const STRUCTURED_DATA = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": VIDEOS.map((video) => ({
    "@type": "VideoObject",
    name: video.title,
    description: video.summary,
    thumbnailUrl: `${SITE_URL}${videoPoster(video)}`,
    contentUrl: `${SITE_URL}${videoSource(video)}`,
    uploadDate: VIDEO_UPLOAD_DATE,
    duration: isoDuration(video.durationSeconds),
    inLanguage: "pt-BR",
  })),
}).replace(/</g, "\\u003c")

export function VideoStructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }}
    />
  )
}
