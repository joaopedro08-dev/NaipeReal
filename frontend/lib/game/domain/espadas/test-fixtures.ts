import type { EspadasState } from "@/lib/game/domain/espadas/types"

export const buildEspadas = (
  changes: Partial<EspadasState> = {}
): EspadasState => ({
  kind: "espadas",
  viewerTeam: 0,
  hand: ["AS", "KS", "9H", "5H", "2H", "QD", "7D", "3D", "KC", "8C"],
  players: [
    { id: "eu", nickname: "Ana", team: 0, handSize: 10, bid: 3, tricks: 1 },
    { id: "beto", nickname: "Beto", team: 1, handSize: 10, bid: 2, tricks: 1 },
    { id: "caio", nickname: "Caio", team: 0, handSize: 10, bid: 0, tricks: 0 },
    { id: "dora", nickname: "Dora", team: 1, handSize: 10, bid: 4, tricks: 1 },
  ],
  scores: [40, -20],
  bags: [3, 6],
  contracts: [3, 6],
  handNumber: 2,
  tricksPerHand: 13,
  dealerId: "dora",
  phase: "playing",
  currentPlayerId: "eu",
  leaderId: "eu",
  trick: [],
  ledSuit: null,
  spadesBroken: false,
  played: [],
  collecting: false,
  betweenHands: false,
  moves: { bid: false, play: ["9H", "5H", "2H", "QD", "7D", "3D", "KC", "8C"] },
  lastTrick: null,
  lastHand: null,
  winnerTeam: null,
  endReason: null,
  comeback: null,
  turnNumber: 12,
  history: [],
  ...changes,
})
