import type { RoomState } from "@/lib/game/domain/types"

export const withLocalDeadline = (
  room: RoomState,
  localNow: number
): RoomState => {
  const toLocal = (serverTime: number | null): number | null =>
    serverTime === null ? null : serverTime - room.serverNow + localNow
  return {
    ...room,
    players: room.players.map((player) => ({
      ...player,
      reconnectDeadlineAt: toLocal(player.reconnectDeadlineAt ?? null),
    })),
    turnDeadlineAt: toLocal(room.turnDeadlineAt),
    matchStartsAt: toLocal(room.matchStartsAt),
    matchEndedAt: toLocal(room.matchEndedAt),
    pausedUntil: toLocal(room.pausedUntil),
    pausedAt: toLocal(room.pausedAt),
    pauseEndsAt: toLocal(room.pauseEndsAt ?? null),
  }
}

export const keepLocalClock = (
  previousServer: RoomState,
  previousLocal: RoomState,
  nextServer: RoomState,
  nextLocal: RoomState
): RoomState => {
  const keep = (
    field:
      | "turnDeadlineAt"
      | "matchStartsAt"
      | "matchEndedAt"
      | "pausedUntil"
      | "pausedAt"
      | "pauseEndsAt"
  ): number | null =>
    previousServer[field] === nextServer[field]
      ? previousLocal[field]
      : nextLocal[field]
  return {
    ...nextLocal,
    turnDeadlineAt: keep("turnDeadlineAt"),
    matchStartsAt: keep("matchStartsAt"),
    matchEndedAt: keep("matchEndedAt"),
    pausedUntil: keep("pausedUntil"),
    pausedAt: keep("pausedAt"),
    pauseEndsAt: keep("pauseEndsAt"),
  }
}
