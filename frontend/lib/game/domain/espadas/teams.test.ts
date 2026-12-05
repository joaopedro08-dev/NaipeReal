import { describe, expect, it } from "vitest"

import {
  bidChoices,
  describeContractPreview,
  describeNextStep,
  describeResult,
  explainEnd,
  seatScore,
  sideLabel,
} from "@/lib/game/domain/espadas/guide"
import { sideKind, sideWords } from "@/lib/game/domain/espadas/sides"
import { buildEspadas } from "@/lib/game/domain/espadas/test-fixtures"
import type { EspadasPlayer } from "@/lib/game/domain/espadas/types"

const NICKNAMES = ["Ana", "Beto", "Caio", "Dora", "Edu", "Fia"] as const
const IDS = ["eu", "beto", "caio", "dora", "edu", "fia"] as const

const playersOf = (
  bids: readonly (number | null)[]
): readonly EspadasPlayer[] =>
  bids.map((bid, seat) => ({
    id: IDS[seat] as string,
    nickname: NICKNAMES[seat] as string,
    team: seat % 2 === 0 ? 0 : 1,
    handSize: 8,
    bid,
    tricks: 0,
  }))

const duel = buildEspadas({ players: playersOf([null, null]) })
const trio = buildEspadas({
  players: playersOf([null, 2, null, 1, null, 3]),
  tricksPerHand: 8,
  phase: "bidding",
  moves: { bid: true, play: [] },
})

describe("ES-RF-08 lances conforme o tamanho da mesa", () => {
  it("oferece de 0 a 8 nos trios e de 0 a 13 nos outros", () => {
    expect(bidChoices(trio)).toHaveLength(9)
    expect(bidChoices(duel)).toHaveLength(14)
    expect(describeNextStep(trio, "eu")).toContain("de 0 a 8")
  })

  it("resume o assento dos trios numa linha", () => {
    expect(seatScore(null, 0)).toBe("Sem lance")
    expect(seatScore(0, 1)).toBe("Zero, fez 1")
    expect(seatScore(3, 2)).toBe("Vazas 2 de 3")
  })

  it("soma o contrato dos três e avisa o lance que falta", () => {
    expect(describeContractPreview(trio, "eu", 3)).toBe(
      "Seus parceiros ainda não deram lance. Você pede 3 vazas."
    )
    const partial = { ...trio, players: playersOf([null, 2, 0, 1, null, 3]) }
    expect(describeContractPreview(partial, "eu", 3)).toBe(
      "Contrato do trio: 3 (parceiros: Zero, falta 1 lance)."
    )
    const full = { ...trio, players: playersOf([null, 2, 2, 1, 1, 3]) }
    expect(describeContractPreview(full, "eu", 3)).toBe(
      "Contrato do trio: 6 (parceiros: 2 e 1)."
    )
  })

  it("no 1 contra 1 o contrato é só o próprio lance", () => {
    expect(describeContractPreview(duel, "eu", 5)).toBe("Você pede 5 vazas.")
    expect(describeContractPreview(duel, "eu", 0)).toContain("Zero")
  })
})

describe("ES-RF-13 nomes dos lados como no Truco", () => {
  it("no 1 contra 1 fala de você e do adversário pelo nome", () => {
    expect(sideKind(duel)).toBe("solo")
    expect(sideLabel(duel, 0)).toBe("Você")
    expect(sideLabel(duel, 1)).toBe("Beto")
    const won = { ...duel, winnerTeam: 0, endReason: "score" } as const
    expect(describeResult(won)).toBe("Você venceu!")
    expect(describeResult({ ...won, winnerTeam: 1 })).toBe("Beto venceu")
  })

  it("nos trios fala em trio", () => {
    const lost = { ...trio, winnerTeam: 1, endReason: "abandoned" } as const
    expect(sideLabel(trio, 0)).toBe("Nós")
    expect(describeResult(lost)).toBe("O trio adversário venceu")
    expect(explainEnd(lost)).toContain("Vence o trio que ficou.")
    expect(sideWords(trio).leaveNotice).toContain("o trio adversário")
  })
})
