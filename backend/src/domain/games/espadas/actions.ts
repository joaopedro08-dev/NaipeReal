import type { Card } from "../../cards/card.js"
import type { RandomSource } from "../../shared/random.js"
import { err, ok } from "../../shared/result.js"
import type { Result } from "../../shared/result.js"
import { isTrump, lowestOf } from "./cards.js"
import type { EspadasErrorCode } from "./errors.js"
import { advancePending } from "./hand-flow.js"
import {
  findPlayer,
  getPlayer,
  handSizeFor,
  isFinished,
  otherTeam,
  replacePlayer,
  seatAfter,
  withEvents,
} from "./model.js"
import type { EspadasGame, PlayerId } from "./model.js"
import { legalCards, refusalFor } from "./tricks.js"

export type EspadasAction =
  { readonly type: "bid"; readonly amount: number } | { readonly type: "play"; readonly card: Card }

export type EspadasActionKind = EspadasAction["type"]

type Outcome = Result<EspadasGame, EspadasErrorCode>

const TIMEOUT_BID = 1

const placeBid = (game: EspadasGame, playerId: PlayerId, amount: number): Outcome => {
  if (game.phase !== "bidding") return err("WRONG_PHASE")
  if (!Number.isInteger(amount) || amount < 0 || amount > handSizeFor(game.players.length)) {
    return err("BID_OUT_OF_RANGE")
  }
  const player = getPlayer(game, playerId)
  const bidders = game.players.filter((candidate) => candidate.bid !== null).length + 1
  const everyoneBid = bidders === game.players.length
  const firstBidder = seatAfter(game.players, game.dealerId)
  return ok(
    withEvents(
      {
        ...game,
        players: replacePlayer(game.players, { ...player, bid: amount }),
        phase: everyoneBid ? "playing" : "bidding",
        currentPlayerId: everyoneBid ? firstBidder : seatAfter(game.players, playerId),
      },
      { type: "bid", playerId, amount }
    )
  )
}

const placeCard = (game: EspadasGame, playerId: PlayerId, card: Card): Outcome => {
  if (game.phase !== "playing") return err("WRONG_PHASE")
  const player = getPlayer(game, playerId)
  const refusal = refusalFor(player.hand, game.trick, game.spadesBroken, card)
  if (refusal) return err(refusal)
  const trick = [...game.trick, { playerId, card }]
  const breaks = isTrump(card) && !game.spadesBroken
  const complete = trick.length === game.players.length
  const placed: EspadasGame = {
    ...game,
    players: replacePlayer(game.players, {
      ...player,
      hand: player.hand.filter((held) => held !== card),
    }),
    trick,
    spadesBroken: game.spadesBroken || breaks,
    played: [...game.played, card],
    pending: complete ? "collect" : null,
    currentPlayerId: complete ? playerId : seatAfter(game.players, playerId),
  }
  return ok(
    withEvents(
      placed,
      { type: "played", playerId, card },
      ...(breaks ? [{ type: "spadesBroken" as const, playerId }] : [])
    )
  )
}

const nextStep = (game: EspadasGame, previous: EspadasGame): EspadasGame => ({
  ...game,
  step: previous.step + 1,
})

const applyAction = (game: EspadasGame, playerId: PlayerId, action: EspadasAction): Outcome => {
  if (isFinished(game)) return err("GAME_FINISHED")
  if (game.pending !== null) return err("TABLE_MOVING")
  if (game.currentPlayerId !== playerId) return err("NOT_YOUR_TURN")
  const played =
    action.type === "bid"
      ? placeBid(game, playerId, action.amount)
      : placeCard(game, playerId, action.card)
  return played.ok ? ok(nextStep(played.value, game)) : played
}

export const playEspadas = (
  game: EspadasGame,
  playerId: PlayerId,
  action: EspadasAction
): Outcome => {
  const played = applyAction(game, playerId, action)
  return played.ok ? ok({ ...played.value, handActed: true }) : played
}

export const timeoutCardOf = (hand: readonly Card[], legal: readonly Card[]): Card => {
  const plain = legal.filter((card) => !isTrump(card))
  return lowestOf(plain.length > 0 ? plain : legal) ?? (hand[0] as Card)
}

export const expireEspadas = (game: EspadasGame, random: RandomSource): EspadasGame => {
  if (isFinished(game)) return game
  if (game.pending !== null) return nextStep(advancePending(game, random), game)
  const playerId = game.currentPlayerId
  const player = getPlayer(game, playerId)
  const timedOut = withEvents(game, { type: "timedOut", playerId })
  const action: EspadasAction =
    game.phase === "bidding"
      ? { type: "bid", amount: TIMEOUT_BID }
      : {
          type: "play",
          card: timeoutCardOf(player.hand, legalCards(player.hand, game.trick, game.spadesBroken)),
        }
  const played = applyAction(timedOut, playerId, action)
  return played.ok ? played.value : nextStep(timedOut, game)
}

export const removeEspadasPlayer = (game: EspadasGame, playerId: PlayerId): EspadasGame => {
  const leaving = findPlayer(game, playerId)
  if (isFinished(game) || !leaving) return game
  const winnerTeam = otherTeam(leaving.team)
  return withEvents(
    { ...game, pending: null, winnerTeam, endReason: "abandoned", step: game.step + 1 },
    { type: "playerLeft", playerId },
    { type: "matchWon", team: winnerTeam }
  )
}
