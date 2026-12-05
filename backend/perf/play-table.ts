import { createInterface } from "node:readline"
import { setTimeout as sleep } from "node:timers/promises"
import type { HintsDto, SeatDto } from "../src/adapters/socket/contract.js"
import { chooseBotAction } from "./bot-strategy.js"
import { connectBot, request } from "./table-client.js"
import type { Bot } from "./table-client.js"

const TARGET = process.env["TARGET_URL"] ?? "http://localhost:4100"
const MATCH_TIMEOUT_MS = Number(process.env["MATCH_TIMEOUT_MS"] ?? 150_000)
const ACTION_INTERVAL_MS = 110
const IDLE_INTERVAL_MS = 20

interface StoredSeat {
  readonly code: string
  readonly nickname: string
  readonly reconnectToken: string
}

const seat = async (event: string, payload: object): Promise<Bot> => {
  const bot = await connectBot(TARGET)
  const ack = await request<SeatDto>(bot.socket, event, payload)
  if (!ack.ok) throw new Error(`${event}: ${ack.error.code}`)
  bot.playerId = ack.data.playerId
  return bot
}

const playTurn = async (bot: Bot): Promise<void> => {
  const hints = await request<HintsDto>(bot.socket, "game:hints")
  if (!bot.myTurn) return
  const action = chooseBotAction(bot.state?.game ?? null, hints.ok ? hints.data : null)
  if (action) await request(bot.socket, "game:action", action)
}

const playToEnd = async (bots: readonly Bot[]): Promise<void> => {
  const deadline = Date.now() + MATCH_TIMEOUT_MS
  while (!bots.some((bot) => bot.state?.status === "finished")) {
    if (Date.now() > deadline) throw new Error("A partida não terminou no prazo")
    const active = bots.find((bot) => bot.myTurn)
    if (active) await playTurn(active)
    await sleep(active ? ACTION_INTERVAL_MS : IDLE_INTERVAL_MS)
  }
}

const [code = "", ...nicknames] = process.argv.slice(2)
const input = createInterface({ input: process.stdin })[Symbol.asyncIterator]()
const bots = await Promise.all(nicknames.map((nickname) => seat("room:join", { code, nickname })))
console.log("ready")

const taken = await input.next()
if (!taken.done) {
  const stored = JSON.parse(taken.value) as StoredSeat
  bots.push(
    await seat("room:reconnect", {
      code: stored.code,
      nickname: stored.nickname,
      reconnectToken: stored.reconnectToken,
    })
  )
  await playToEnd(bots)
  console.log("finished")
  await input.next()
}
bots.forEach((bot) => bot.socket.disconnect())
process.exit(0)
