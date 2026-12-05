import { spawn } from "node:child_process"
import { resolve } from "node:path"
import { createInterface } from "node:readline"

import { BACKEND_URL } from "./bot"

export const MATCH_TIMEOUT_MS = 420_000

const BACKEND_DIR = resolve(import.meta.dirname, "../../backend")

export interface MatchBots {
  playMatchAs(storedSeat: string): Promise<void>
  close(): void
}

export const seatMatchBots = async (
  code: string,
  nicknames: readonly string[]
): Promise<MatchBots> => {
  const script = spawn(
    process.execPath,
    ["--import", "tsx", "perf/play-table.ts", code, ...nicknames],
    {
      cwd: BACKEND_DIR,
      env: {
        ...process.env,
        TARGET_URL: BACKEND_URL,
        MATCH_TIMEOUT_MS: String(MATCH_TIMEOUT_MS),
      },
    }
  )
  let failure = ""
  script.stderr.on("data", (chunk: Buffer) => {
    failure += chunk.toString()
  })
  const output = createInterface({ input: script.stdout })[
    Symbol.asyncIterator
  ]()
  const close = () => {
    script.kill()
  }
  const waitFor = async (step: string) => {
    const line = await output.next()
    if (line.value === step) return
    close()
    throw new Error(`Os bots não chegaram à etapa "${step}":\n${failure}`)
  }

  await waitFor("ready")
  return {
    async playMatchAs(storedSeat) {
      script.stdin.write(`${storedSeat}\n`)
      await waitFor("finished")
    },
    close,
  }
}
