import { z } from "zod"
import { createFullDeck, SUITS } from "../../../../domain/cards/card.js"
import type { Card } from "../../../../domain/cards/card.js"
import { computeMauMauHints } from "../../../../domain/games/mau-mau/hints.js"
import { MAU_MAU_ID } from "../../../../domain/games/mau-mau/model.js"
import type { MauMauGame, PlayerId } from "../../../../domain/games/mau-mau/model.js"
import { toMauMauView } from "../../../../domain/games/mau-mau/player-view.js"
import type { GameAdapter } from "../../game-adapter.js"
import type { MauMauHintsDto, MauMauStateDto } from "./contract.js"
import { describeMauMauHistory, describeMauMauSuggestion, MAU_MAU_ERRORS } from "./messages.js"

const HISTORY_LIMIT = 60

const card = z.enum(createFullDeck() as readonly [Card, ...Card[]])

export const mauMauActionSchema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("play"),
    card,
    suit: z.enum(SUITS).optional(),
    callMau: z.boolean().optional(),
  }),
  z.strictObject({ type: z.literal("draw") }),
  z.strictObject({ type: z.literal("pass") }),
])

const presenter = (game: MauMauGame) => {
  const history = describeMauMauHistory(game, HISTORY_LIMIT)
  return (viewerId: PlayerId): MauMauStateDto => {
    const { viewerId: _viewer, events: _events, ...view } = toMauMauView(game, viewerId)
    return { kind: "mau-mau", ...view, history }
  }
}

const hints = (game: MauMauGame, viewerId: PlayerId): MauMauHintsDto => {
  const { suggestions, ...rest } = computeMauMauHints(toMauMauView(game, viewerId))
  return {
    kind: "mau-mau",
    ...rest,
    suggestions: suggestions.map((suggestion) => ({
      action: suggestion.action,
      sentence: describeMauMauSuggestion(suggestion),
    })),
  }
}

export const mauMauAdapter: GameAdapter<MauMauGame, MauMauStateDto, MauMauHintsDto> = {
  id: MAU_MAU_ID,
  actionSchema: mauMauActionSchema,
  errorMessages: MAU_MAU_ERRORS,
  presenter,
  hints,
}
