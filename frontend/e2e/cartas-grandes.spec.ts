import { expect, test } from "@playwright/test"

import { TableBot } from "./bot"

test("Blackjack com cartas grandes cabe na tela sem rolagem lateral", async ({
  page,
}, testInfo) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "naipe-real:preferencias",
      JSON.stringify({ reducedMotion: true, cardSize: "large" })
    )
  )
  await page.goto("/")
  await expect(page.getByText("Conectando ao servidor")).toBeHidden({
    timeout: 60_000,
  })
  await page.getByRole("button", { name: /Trocar de jogo/ }).click()
  await page.getByRole("radio", { name: /^Blackjack:/ }).click()
  await page.getByPlaceholder("Como os amigos te chamam?").fill("Ana")
  await page
    .getByRole("tabpanel", { name: "Nova sala" })
    .getByRole("button", { name: "Criar sala de Blackjack" })
    .click()
  await expect(page).toHaveURL(/sala=/)
  const code = new URL(page.url()).searchParams.get("sala") ?? ""
  const bot = await TableBot.join(code, "Bia")
  try {
    await page.getByRole("button", { name: "Iniciar Blackjack" }).click()
    await expect(page.getByLabel("Banca")).toBeVisible()
    await expect(page.getByRole("img", { name: /^(As|Ás|\d|[A-Z])/ }).first())
      .toBeVisible({ timeout: 40_000 })
      .catch(() => undefined)
    await page.waitForTimeout(12_000)
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    )
    expect(overflow).toBeLessThanOrEqual(1)
    await page.screenshot({
      path: testInfo.outputPath(
        `blackjack-grande-${testInfo.project.name}.png`
      ),
    })
  } finally {
    bot.close()
  }
})
