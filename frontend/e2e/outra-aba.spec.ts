import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"

import { TableBot } from "./bot"

const REPLACED_MESSAGE = "Esta sala foi aberta em outra aba ou aparelho."
const SCREEN_TIMEOUT_MS = 60_000
const TWO_TABS_TIMEOUT_MS = 300_000

const expectScreen = expect.configure({ timeout: SCREEN_TIMEOUT_MS })

const startButton = (tab: Page) =>
  tab.getByRole("button", { name: "Iniciar Rouba Monte" })

const takeOverButton = (tab: Page) =>
  tab.getByRole("button", { name: "Usar aqui" })

const hand = (tab: Page) => tab.getByRole("region", { name: "Sua mão e ações" })

const expectSeatToMove = async (to: Page, from: Page) => {
  await expectScreen(from.getByText(REPLACED_MESSAGE)).toBeVisible()
  await expectScreen(takeOverButton(from)).toBeInViewport()
  await expectScreen(to.getByText(REPLACED_MESSAGE)).toBeHidden()
  await expectScreen(takeOverButton(to)).toBeHidden()
}

test("Usar aqui passa o lugar de uma aba da sala para a outra", async ({
  context,
  page: first,
}) => {
  test.setTimeout(TWO_TABS_TIMEOUT_MS)
  const errors: string[] = []
  context.on("weberror", (failure) => errors.push(failure.error().message))
  await first.addInitScript(() =>
    localStorage.setItem(
      "naipe-real:preferencias",
      JSON.stringify({ reducedMotion: true })
    )
  )

  await first.goto("/")
  await expectScreen(first.getByText("Conectando ao servidor")).toBeHidden()
  await first.getByPlaceholder("Como os amigos te chamam?").fill("Ana")
  await first
    .getByRole("tabpanel", { name: "Nova sala" })
    .getByRole("button", { name: "Criar sala de Rouba Monte" })
    .click()
  await expectScreen(first).toHaveURL(/sala=/)
  const code = new URL(first.url()).searchParams.get("sala") ?? ""

  const bot = await TableBot.join(code, "Bia")
  try {
    await expectScreen(startButton(first)).toBeEnabled()

    const second = await context.newPage()
    await second.goto(first.url())
    await expectScreen(startButton(second)).toBeEnabled()
    await expectSeatToMove(second, first)

    await takeOverButton(first).click()
    await expectSeatToMove(first, second)

    await startButton(first).click()
    await expectScreen(hand(first)).toBeVisible()
    await expectScreen(startButton(second)).toBeVisible()

    await takeOverButton(second).click()
    await expectSeatToMove(second, first)
    await expectScreen(hand(second)).toBeVisible()
  } finally {
    bot.close()
  }
  expect(errors).toEqual([])
})
