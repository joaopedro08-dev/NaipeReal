import { formatScore, unitFor } from "@/lib/game/domain/podium"
import type { PodiumEntry, ScoreUnit } from "@/lib/game/domain/podium"

export const buildShareText = (
  gameName: string,
  entries: readonly PodiumEntry[],
  unit: ScoreUnit,
  summary: string | null = null
): string => {
  const lines = [...entries]
    .sort((first, second) => first.place - second.place)
    .map(
      (entry) =>
        `${entry.place}º ${entry.name}: ${formatScore(entry.score)} ${unitFor(entry.score, unit)}`
    )
  const body = lines.length > 0 || summary === null ? lines : [summary]
  return [`Resultado de ${gameName} no Naipe Real`, ...body].join("\n")
}
