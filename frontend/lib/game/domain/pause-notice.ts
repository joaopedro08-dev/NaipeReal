import type { RoomState } from "@/lib/game/domain/types"

export interface PauseNotice {
  readonly kind: "paused" | "resumed"
  readonly title: string
  readonly detail: string
}

const hostName = (room: RoomState): string =>
  room.players.find((player) => player.id === room.hostId)?.nickname ??
  "O anfitrião"

export interface PauseSnapshot {
  readonly pausedAt: number | null
  readonly pauseEndsAt: number | null
}

const AUTO_RESUME_TOLERANCE_MS = 2_000

export const formatCountdown = (seconds: number): string => {
  const whole = Math.max(0, Math.ceil(seconds))
  const minutes = Math.floor(whole / 60)
  return `${minutes}:${String(whole % 60).padStart(2, "0")}`
}

const limitSentence = (room: RoomState): string => {
  if (room.pausedAt === null || room.pauseEndsAt === null) return ""
  const minutes = Math.max(
    1,
    Math.round((room.pauseEndsAt - room.pausedAt) / 60_000)
  )
  const unit = minutes === 1 ? "1 minuto" : `${minutes} minutos`
  return ` Se ninguém continuar, a partida volta sozinha em ${unit}.`
}

const pausedNotice = (room: RoomState): PauseNotice => {
  if (room.hostId === room.viewerId) {
    return {
      kind: "paused",
      title: "Você pausou a partida",
      detail: `O relógio da vez parou. Quando a mesa estiver pronta, use Continuar partida no menu.${limitSentence(room)}`,
    }
  }
  const host = hostName(room)
  return {
    kind: "paused",
    title: `${host} pausou a partida`,
    detail: `O relógio da vez parou e ninguém perde a jogada. A mesa volta quando ${host} continuar.${limitSentence(room)}`,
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

const autoResumedNotice = (): PauseNotice => ({
  kind: "resumed",
  title: "A partida voltou sozinha",
  detail: "A pausa chegou ao limite e o relógio da vez voltou a correr.",
})

const expiredOnItsOwn = (previous: PauseSnapshot, now: number): boolean =>
  previous.pauseEndsAt !== null &&
  now >= previous.pauseEndsAt - AUTO_RESUME_TOLERANCE_MS

export const pauseNoticeFor = (
  previous: PauseSnapshot,
  room: RoomState,
  now: number
): PauseNotice | null => {
  if (room.status !== "playing") return null
  const paused = room.pausedAt !== null
  if (paused === (previous.pausedAt !== null)) return null
  if (paused) return pausedNotice(room)
  return expiredOnItsOwn(previous, now)
    ? autoResumedNotice()
    : resumedNotice(room)
}
