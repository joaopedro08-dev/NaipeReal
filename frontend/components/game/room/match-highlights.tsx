import { Sparkles } from "lucide-react"

import type { Highlight } from "@/lib/game/domain/highlights"

export function MatchHighlights({
  highlights,
}: {
  highlights: readonly Highlight[]
}) {
  if (highlights.length === 0) return null
  return (
    <section
      aria-labelledby="destaques-partida"
      className="flex flex-col gap-2"
    >
      <h2
        id="destaques-partida"
        className="flex items-center gap-2 font-heading text-lg font-semibold"
      >
        <Sparkles aria-hidden className="size-4 text-gold" />
        Destaques da partida
      </h2>
      <dl className="grid gap-2 sm:grid-cols-3">
        {highlights.map((highlight) => (
          <div
            key={highlight.label}
            className="rounded-xl bg-muted px-3 py-2.5 text-foreground ring-1 ring-border"
          >
            <dt className="text-xs text-muted-foreground">{highlight.label}</dt>
            <dd className="font-heading text-base font-semibold text-balance">
              {highlight.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
