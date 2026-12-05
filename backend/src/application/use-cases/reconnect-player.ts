import { markReconnected } from "../../domain/room/room.js"
import type { Room, RoomPlayer } from "../../domain/room/room.js"
import { err, ok } from "../../domain/shared/result.js"
import { sameSecret } from "../../domain/shared/secret.js"
import type { Result } from "../../domain/shared/result.js"
import type { ApplicationErrorCode } from "../errors.js"
import type { Clock } from "../ports.js"
import type { Actor, RoomSession } from "../room-session.js"
import type { SeatGrant } from "./create-room.js"

export interface SeatClaim {
  readonly code: string
  readonly nickname: string
  readonly reconnectToken: string
}

const claimedPlayer = (room: Room, claim: SeatClaim): RoomPlayer | undefined =>
  room.players.find(
    (seated) =>
      seated.nickname === claim.nickname && sameSecret(seated.reconnectToken, claim.reconnectToken)
  )

export class ReconnectPlayer {
  constructor(
    private readonly session: RoomSession,
    private readonly clock: Clock
  ) {}

  holdsSeat(actor: Actor, claim: SeatClaim): boolean {
    if (actor.roomCode !== claim.code) return false
    const room = this.session.load(claim.code)
    return room.ok && claimedPlayer(room.value, claim)?.id === actor.playerId
  }

  execute(input: SeatClaim): Result<SeatGrant, ApplicationErrorCode> {
    const room = this.session.load(input.code)
    if (!room.ok) return room

    const player = claimedPlayer(room.value, input)
    if (!player) return err("INVALID_RECONNECT")

    const saved = this.session.commit(markReconnected(room.value, player.id, this.clock.now()))
    return ok({
      room: saved,
      roomCode: input.code,
      playerId: player.id,
      reconnectToken: player.reconnectToken,
    })
  }
}
