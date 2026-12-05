import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import type { Ack, RoomStateDto } from "../src/adapters/socket/contract.js"
import { canAct, tableOpensAt } from "./bot-strategy.js"

const ACK_TIMEOUT_MS = 10_000
const CONNECT_TIMEOUT_MS = 60_000

export const request = <T>(socket: Socket, event: string, payload?: unknown): Promise<Ack<T>> =>
  new Promise((resolve) => {
    const client = socket.timeout(ACK_TIMEOUT_MS)
    const settle = (failure: Error | null, ack: Ack<T>) =>
      resolve(
        failure ? { ok: false, error: { code: "ACK_TIMEOUT", message: failure.message } } : ack
      )
    if (payload === undefined) client.emit(event, settle)
    else client.emit(event, payload, settle)
  })

export class Bot {
  state: RoomStateDto | null = null
  playerId = ""
  private opensAt = 0

  constructor(readonly socket: Socket) {}

  receive(state: RoomStateDto): void {
    this.state = state
    this.opensAt = tableOpensAt(state, Date.now())
  }

  get myTurn(): boolean {
    return (
      this.state?.status === "playing" &&
      Date.now() >= this.opensAt &&
      canAct(this.state.game, this.playerId)
    )
  }
}

export const connectBot = async (
  target: string,
  onState: (bot: Bot, state: RoomStateDto) => void = () => undefined
): Promise<Bot> => {
  const socket = io(target, {
    transports: ["websocket"],
    forceNew: true,
    reconnection: false,
    timeout: CONNECT_TIMEOUT_MS,
  })
  const bot = new Bot(socket)
  socket.on("room:state", (state: RoomStateDto) => {
    bot.receive(state)
    onState(bot, state)
  })
  await new Promise<void>((done, fail) => {
    socket.once("connect", done)
    socket.once("connect_error", fail)
  })
  return bot
}
