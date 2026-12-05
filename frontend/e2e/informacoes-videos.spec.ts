import { expect, test } from "@playwright/test"

const VIDEO_COUNT = 11

test("os vídeos da página de regras só baixam depois do clique", async ({
  page,
}) => {
  const downloads: string[] = []
  page.on("request", (request) => {
    if (request.url().endsWith(".mp4")) downloads.push(request.url())
  })
  await page.goto("/informacoes")

  const players = page.locator("video")
  await expect(players).toHaveCount(VIDEO_COUNT)
  for (const player of await players.all()) {
    await expect(player).toHaveAttribute("preload", "none")
    await expect(player).not.toHaveAttribute("autoplay", /.*/)
  }
  await page
    .getByRole("button", { name: /^Assistir: Como jogar Poker/ })
    .scrollIntoViewIfNeeded()
  expect(downloads).toEqual([])
})

test("cada jogo oferece capítulos e botão de assistir", async ({ page }) => {
  await page.goto("/informacoes")

  await expect(
    page.getByRole("button", {
      name: /^Assistir: O Naipe Real em menos de 3 minutos/,
    })
  ).toBeVisible()
  for (const game of [
    "Rouba Monte",
    "Truco Paulista",
    "Truco Mineiro",
    "Três Trincas",
    "Poker Texas Hold'em",
    "Cacheta",
    "Blackjack",
    "Mau-Mau",
    "Espadas",
    "Paciência",
  ]) {
    await expect(
      page.getByRole("button", {
        name: new RegExp(`^Assistir: Como jogar ${game}`),
      })
    ).toBeVisible()
    await expect(
      page.getByRole("navigation", { name: `Capítulos: Como jogar ${game}` })
    ).toBeVisible()
  }
})

test("a página não ganha rolagem lateral com os vídeos", async ({ page }) => {
  await page.goto("/informacoes")
  await page
    .getByRole("button", { name: /^Assistir: Como jogar Blackjack/ })
    .scrollIntoViewIfNeeded()
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  )
  expect(overflow).toBeLessThanOrEqual(1)
  const tooWide = await page.evaluate(() =>
    [...document.querySelectorAll("video")]
      .map((video) => video.getBoundingClientRect())
      .filter(
        (box) =>
          box.left < -1 || box.right > document.documentElement.clientWidth + 1
      )
      .map((box) => Math.round(box.width))
  )
  expect(tooWide).toEqual([])
})
