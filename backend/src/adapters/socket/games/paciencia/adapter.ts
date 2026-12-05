import { z } from "zod"
import { createFullDeck } from "../../../../domain/cards/card.js"
import type { Card } from "../../../../domain/cards/card.js"
import { findAdvice } from "../../../../domain/games/paciencia/analysis.js"
import { COLUMN_COUNT, isFinished, PACIENCIA_ID } from "../../../../domain/games/paciencia/model.js"
import type { PacienciaGame, PlayerId } from "../../../../domain/games/paciencia/model.js"
import { toPacienciaView } from "../../../../domain/games/paciencia/player-view.js"
import type { GameAdapter } from "../../game-adapter.js"
import type { PacienciaHintsDto, PacienciaStateDto } from "./contract.js"
import { describePacienciaAdvice, PACIENCIA_ERRORS } from "./messages.js"

const cardSchema = z.enum(createFullDeck() as readonly [Card, ...Card[]])

const destinationSchema = z.union([
  z.literal("foundation"),
  z
    .number()
    .int()
    .min(0)
    .max(COLUMN_COUNT - 1),
])

export const pacienciaActionSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("move"), card: cardSchema, to: destinationSchema }),
  z.strictObject({ type: z.literal("draw") }),
  z.strictObject({ type: z.literal("undo") }),
  z.strictObject({ type: z.literal("complete") }),
  z.strictObject({ type: z.literal("giveUp") }),
])

const presenter =
  (game: PacienciaGame) =>
  (viewerId: PlayerId): PacienciaStateDto => {
    const { viewerId: _viewer, ...view } = toPacienciaView(game, viewerId)
    return { kind: "paciencia", ...view }
  }

const hints = (game: PacienciaGame, viewerId: PlayerId): PacienciaHintsDto => {
  const advice = isFinished(game) || viewerId !== game.player.id ? null : findAdvice(game.layout)
  if (!advice) return { kind: "paciencia", suggestion: null }
  const sentence = describePacienciaAdvice(advice, game.layout)
  const suggestion =
    advice.kind === "draw"
      ? { action: { type: "draw" } as const, reason: "draw" as const, sentence }
      : {
          action: { type: "move" as const, card: advice.card, to: advice.to },
          reason: advice.reason,
          sentence,
        }
  return { kind: "paciencia", suggestion }
}

export const pacienciaAdapter: GameAdapter<PacienciaGame, PacienciaStateDto, PacienciaHintsDto> = {
  id: PACIENCIA_ID,
  actionSchema: pacienciaActionSchema,
  errorMessages: PACIENCIA_ERRORS,
  presenter,
  hints,
}
