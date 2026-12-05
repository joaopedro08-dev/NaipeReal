"use client"

import { MatchMenu } from "@/components/game/table/match-menu"
import { PACIENCIA_RULE_SECTIONS } from "@/lib/game/domain/paciencia/how-to-play"
import type { RoomState } from "@/lib/game/domain/types"

export function PacienciaMenu({
  room,
  hintsEnabled,
  onHintsChange,
}: {
  room: RoomState
  hintsEnabled: boolean
  onHintsChange: (enabled: boolean) => void
}) {
  return (
    <MatchMenu
      room={room}
      gameId="paciencia"
      gameName="Paciência"
      subtitle="sem tempo por jogada"
      hintsEnabled={hintsEnabled}
      onHintsChange={onHintsChange}
      hintsReady
      hintsContent={
        room.hintsAllowed &&
        hintsEnabled && (
          <p className="text-sm text-muted-foreground">
            Toque em Dica, embaixo da mesa, para ver uma jogada possível.
          </p>
        )
      }
      rules={PACIENCIA_RULE_SECTIONS}
      leaveNotice="A partida é descartada e não entra em nenhum placar."
    />
  )
}
