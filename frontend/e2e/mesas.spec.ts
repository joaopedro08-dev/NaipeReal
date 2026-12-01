import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"

import { TableBot } from "./bot"

const GAMES = [
  { name: "Rouba Monte", endsWhenOpponentLeaves: true },
  { name: "Truco Paulista", endsWhenOpponentLeaves: true },
  { name: "Três Trincas", endsWhenOpponentLeaves: true },
  { name: "Poker Texas Hold'em", endsWhenOpponentLeaves: true },
  { name: "Cacheta", endsWhenOpponentLeaves: true },
  { name: "Blackjack", endsWhenOpponentLeaves: false },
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

const roomCodeOf = (page: Page): string => {
  const code = new URL(page.url()).searchParams.get("sala")
  if (!code) throw new Error("A sala não apareceu no endereço")
  return code
}

for (const { name: game, endsWhenOpponentLeaves } of GAMES) {
  test(`${game}: lobby, mesa e tela final sem rolagem lateral`, async ({
    page,
  }, testInfo) => {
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

    const bot = await TableBot.join(roomCodeOf(page), "Bia")
    try {
      await page.getByRole("button", { name: `Iniciar ${game}` }).click()
      await expect(page.getByRole("main")).toBeVisible()
      await page.waitForTimeout(2_500)
      await expectNoHorizontalScroll(page)
      await page.screenshot({
        path: testInfo.outputPath(`mesa-${testInfo.project.name}.png`),
      })

      await bot.leave()
      if (!endsWhenOpponentLeaves) {
        await expectNoHorizontalScroll(page)
        return
      }
      const share = page.getByRole("button", { name: "Compartilhar resultado" })
      await expect(share).toBeVisible({ timeout: 30_000 })
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      await expectNoHorizontalScroll(page)
      await page.screenshot({
        path: testInfo.outputPath(`final-${testInfo.project.name}.png`),
        fullPage: true,
      })
    } finally {
      bot.close()
    }
    expect(errors).toEqual([])
  })
}
