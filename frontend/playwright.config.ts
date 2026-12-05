import { defineConfig } from "@playwright/test"

const FRONTEND_PORT = 3100
const BACKEND_PORT = 4100
const FRONTEND_URL = `http://localhost:${FRONTEND_PORT}`
const BACKEND_URL = `http://localhost:${BACKEND_PORT}`
const reuseExistingServer = !process.env.CI

export default defineConfig({
  testDir: "e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: FRONTEND_URL, trace: "retain-on-failure" },
  projects: [
    {
      name: "celular-360",
      use: { viewport: { width: 360, height: 740 }, hasTouch: true },
    },
    {
      name: "desktop-1440",
      use: { viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: [
    {
      command: "pnpm --dir ../backend exec tsx src/main/server.ts",
      url: `${BACKEND_URL}/readyz`,
      reuseExistingServer,
      timeout: 60_000,
      env: {
        PORT: String(BACKEND_PORT),
        METRICS_PORT: "0",
        PUBLIC_URL: FRONTEND_URL,
        CORS_ORIGIN: FRONTEND_URL,
        LOG_LEVEL: "silent",
        MATCH_COUNTDOWN_SECONDS: "1",
        TURN_SECONDS: "4",
        TABLE_PAUSE_MS: "0",
        MAX_ROOMS: "200",
        MAX_ROOMS_PER_IP: "200",
        ROOM_CREATIONS_PER_MINUTE: "1000",
        ROOM_JOINS_PER_MINUTE: "1000",
        MAX_CONNECTIONS_PER_IP: "1000",
      },
    },
    {
      command: `pnpm build && pnpm exec next start --port ${FRONTEND_PORT}`,
      url: FRONTEND_URL,
      reuseExistingServer,
      timeout: 300_000,
      env: { NEXT_PUBLIC_SERVER_URL: BACKEND_URL },
    },
  ],
})
