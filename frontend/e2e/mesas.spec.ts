import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"

import { MATCH_TIMEOUT_MS, seatMatchBots } from "./match-bots"
import type { MatchBots } from "./match-bots"

const BOT_NAMES = ["Bia", "Caio", "Dani"] as const
const SEAT_STORAGE_KEY = "naipe-real:assento"
const SCREEN_TIMEOUT_MS = 90_000

const GAMES = [
  { name: "Rouba Monte", bots: 1 },
  { name: "Truco Paulista", bots: 1 },
  { name: "Truco Mineiro", bots: 1 },
  { name: "Três Trincas", bots: 1 },
  { name: "Poker Texas Hold'em", bots: 1 },
  { name: "Cacheta", bots: 1 },
  { name: "Blackjack", bots: 1 },
  { name: "Mau-Mau", bots: 1 },
  { name: "Espadas", bots: 3 },
  { name: "Paciência", bots: 0 },
] as const

const expectNoHorizontalScroll = async (page: Page) => {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  )
  expect(overflow).toBeLessThanOrEqual(1)
}

const chooseGame = async (page: Page, game: string) => {
  await page.getByRole("button", { name: /Trocar de jogo/ }).click()
  await page
    .getByRole("searchbox", { name: "Buscar jogo pelo nome" })
    .fill(game)
  await page.getByRole("radio", { name: new RegExp(`^${game}:`) }).click()
}

const giveUp = async (page: Page) => {
  await page.getByRole("button", { name: "Desistir", exact: true }).click()
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Desistir" })
    .click()
}

const letBotsFinish = async (page: Page, bots: MatchBots) => {
  const seat = await page.evaluate(
    (key) => localStorage.getItem(key),
    SEAT_STORAGE_KEY
  )
  if (!seat) throw new Error("O lugar não ficou salvo no navegador")
  const room = page.url()
  await page.goto("/informacoes")
  await bots.playMatchAs(seat)
  await page.goto(room)
}

const roomCodeOf = (page: Page): string => {
  const code = new URL(page.url()).searchParams.get("sala")
  if (!code) throw new Error("A sala não apareceu no endereço")
  return code
}

for (const { name: game, bots: botCount } of GAMES) {
  test(`${game}: lobby, mesa e tela final sem rolagem lateral`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(MATCH_TIMEOUT_MS + SCREEN_TIMEOUT_MS)
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.addInitScript(() =>
      localStorage.setItem(
        "naipe-real:preferencias",
        JSON.stringify({ reducedMotion: true })
      )
    )

    await page.goto("/")
    await expect(page.getByText("Conectando ao servidor")).toBeHidden({
      timeout: 60_000,
    })
    await chooseGame(page, game)
    await page.getByPlaceholder("Como os amigos te chamam?").fill("Ana")
    await page
      .getByRole("tabpanel", { name: "Nova sala" })
      .getByRole("button", { name: `Criar sala de ${game}` })
      .click()
    await expect(page).toHaveURL(/sala=/)
    await expectNoHorizontalScroll(page)

    const bots =
      botCount > 0
        ? await seatMatchBots(roomCodeOf(page), BOT_NAMES.slice(0, botCount))
        : null
    try {
      await page.getByRole("button", { name: `Iniciar ${game}` }).click()
      await expect(page.getByRole("main")).toBeVisible()
      await page.waitForTimeout(2_500)
      await expectNoHorizontalScroll(page)
      await page.screenshot({
        path: testInfo.outputPath(`mesa-${testInfo.project.name}.png`),
      })

      if (bots) await letBotsFinish(page, bots)
      else await giveUp(page)
      const share = page.getByRole("button", { name: "Compartilhar resultado" })
      await expect(share).toBeVisible({ timeout: 30_000 })
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      if (bots) {
        await expect(
          page.getByRole("heading", { name: "Destaques da partida" })
        ).toBeVisible()
      }
      await expectNoHorizontalScroll(page)
      await page.screenshot({
        path: testInfo.outputPath(`final-${testInfo.project.name}.png`),
        fullPage: true,
      })
    } finally {
      bots?.close()
    }
    expect(errors).toEqual([])
  })
}
