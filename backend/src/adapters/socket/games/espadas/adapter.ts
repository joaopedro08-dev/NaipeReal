import { z } from "zod"
import { createFullDeck } from "../../../../domain/cards/card.js"
import type { Card } from "../../../../domain/cards/card.js"
import { computeEspadasHints } from "../../../../domain/games/espadas/hints.js"
import { ESPADAS_ID } from "../../../../domain/games/espadas/model.js"
import type { EspadasGame, PlayerId } from "../../../../domain/games/espadas/model.js"
import { toEspadasView } from "../../../../domain/games/espadas/player-view.js"
import type { GameAdapter } from "../../game-adapter.js"
import type { EspadasHintsDto, EspadasStateDto } from "./contract.js"
import {
  describeEspadasHistory,
  describeEspadasSuggestion,
  ESPADAS_ERRORS,
} from "./messages.js"

const HISTORY_LIMIT = 60

const card = z.enum(createFullDeck() as readonly [Card, ...Card[]])

export const espadasActionSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("bid"), amount: z.number() }),
  z.strictObject({ type: z.literal("play"), card }),
])

const presenter = (game: EspadasGame) => {
  const history = describeEspadasHistory(game, HISTORY_LIMIT)
  return (viewerId: PlayerId): EspadasStateDto => {
    const { viewerId: _viewer, events: _events, ...view } = toEspadasView(game, viewerId)
    return { kind: "espadas", ...view, history }
  }
}

const hints = (game: EspadasGame, viewerId: PlayerId): EspadasHintsDto => {
  const { suggestions, ...rest } = computeEspadasHints(toEspadasView(game, viewerId))
  return {
    kind: "espadas",
    ...rest,
    suggestions: suggestions.map((suggestion) => ({
      action: suggestion.action,
      sentence: describeEspadasSuggestion(suggestion),
    })),
  }
}

export const espadasAdapter: GameAdapter<EspadasGame, EspadasStateDto, EspadasHintsDto> = {
  id: ESPADAS_ID,
  actionSchema: espadasActionSchema,
  errorMessages: ESPADAS_ERRORS,
  presenter,
  hints,
}
