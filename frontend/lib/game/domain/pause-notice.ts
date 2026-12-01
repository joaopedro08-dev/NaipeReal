import type { RoomState } from "@/lib/game/domain/types"

export interface PauseNotice {
  readonly kind: "paused" | "resumed"
  readonly title: string
  readonly detail: string
}

const hostName = (room: RoomState): string =>
  room.players.find((player) => player.id === room.hostId)?.nickname ??
  "O anfitrião"

const pausedNotice = (room: RoomState): PauseNotice => {
  if (room.hostId === room.viewerId) {
    return {
      kind: "paused",
      title: "Você pausou a partida",
      detail:
        "O relógio da vez parou. Quando a mesa estiver pronta, use Continuar partida no menu.",
    }
  }
  const host = hostName(room)
  return {
    kind: "paused",
    title: `${host} pausou a partida`,
    detail: `O relógio da vez parou e ninguém perde a jogada. A mesa volta quando ${host} continuar.`,
  }
}

const resumedNotice = (room: RoomState): PauseNotice => ({
  kind: "resumed",
  title:
    room.hostId === room.viewerId
      ? "Partida retomada"
      : `${hostName(room)} retomou a partida`,
  detail: "O relógio da vez voltou a correr.",
})

export const pauseNoticeFor = (
  previousPausedAt: number | null,
  room: RoomState
): PauseNotice | null => {
  if (room.status !== "playing") return null
  const paused = room.pausedAt !== null
  if (paused === (previousPausedAt !== null)) return null
  return paused ? pausedNotice(room) : resumedNotice(room)
}
