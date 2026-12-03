import type { MauMauState } from "@/lib/game/domain/mau-mau/types"

export const buildMauMau = (
  changes: Partial<MauMauState> = {}
): MauMauState => ({
  kind: "mau-mau",
  hand: ["KH", "9S", "JC", "7D", "2H"],
  drawnCard: null,
  players: [
    { id: "eu", nickname: "Ana", handSize: 5, status: "playing" },
    { id: "beto", nickname: "Beto", handSize: 5, status: "playing" },
    { id: "caio", nickname: "Caio", handSize: 5, status: "playing" },
  ],
  discardTop: "4H",
  suit: "H",
  penalty: 0,
  stockSize: 36,
  discardSize: 1,
  skippedId: null,
  currentPlayerId: "eu",
  turnNumber: 1,
  stage: "start",
  moves: { play: ["KH", "JC", "2H"], draw: false, pass: false },
  winnerId: null,
  endReason: null,
  history: [],
  ...changes,
})
