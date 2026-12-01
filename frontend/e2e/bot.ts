import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"

const BACKEND_URL = "http://localhost:4100"

interface Seat {
  readonly playerId: string
}

type Ack<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: { readonly code: string } }

export class TableBot {
  private constructor(private readonly socket: Socket) {}

  static async join(code: string, nickname: string): Promise<TableBot> {
    const socket = io(BACKEND_URL, {
      transports: ["websocket"],
      forceNew: true,
      reconnection: false,
    })
    await new Promise<void>((resolve, reject) => {
      socket.once("connect", resolve)
      socket.once("connect_error", reject)
    })
    const bot = new TableBot(socket)
    await bot.send<Seat>("room:join", { code, nickname })
    return bot
  }

  async leave(): Promise<void> {
    await this.send("room:leave")
    this.socket.disconnect()
  }

  close(): void {
    this.socket.disconnect()
  }

  private async send<T>(event: string, payload?: unknown): Promise<T> {
    const ack = await new Promise<Ack<T>>((resolve) => {
      if (payload === undefined) this.socket.emit(event, resolve)
      else this.socket.emit(event, payload, resolve)
    })
    if (!ack.ok) throw new Error(`${event}: ${ack.error.code}`)
    return ack.data
  }
}
