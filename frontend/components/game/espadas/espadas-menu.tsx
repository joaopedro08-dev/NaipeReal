"use client"

import { MatchMenu } from "@/components/game/table/match-menu"
import { ESPADAS_RULE_SECTIONS } from "@/lib/game/domain/espadas/how-to-play"
import type {
  EspadasHints,
  EspadasState,
} from "@/lib/game/domain/espadas/types"
import { nicknameOf } from "@/lib/game/domain/espadas/guide"
import { sideKind, sideWords } from "@/lib/game/domain/espadas/sides"
import type { RoomState } from "@/lib/game/domain/types"

export function EspadasMenu({
  room,
  game,
  hints,
  hintsEnabled,
  onHintsChange,
}: {
  room: RoomState
  game: EspadasState
  hints: EspadasHints | null
  hintsEnabled: boolean
  onHintsChange: (enabled: boolean) => void
}) {
  return (
    <MatchMenu
      room={room}
      gameId="espadas"
      gameName="Espadas"
      subtitle={`mão ${game.handNumber}, meta de 300 pontos`}
      hintsEnabled={hintsEnabled}
      onHintsChange={onHintsChange}
      hintsReady={hints !== null}
      hintsContent={
        hints && (
          <>
            <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
              {hints.suggestions.map((suggestion) => (
                <li key={suggestion.sentence}>{suggestion.sentence}</li>
              ))}
            </ol>
            <p className="text-sm">
              {sideKind(game) === "solo"
                ? "Espadas que você ainda não viu: "
                : "Espadas ainda em jogo: "}
              <b>{hints.spadesLeft}</b>
              {hints.spadesBroken ? "" : " (ainda não quebradas)"}.
            </p>
            {hints.nilAtRiskId && (
              <p className="text-sm text-rose-200">
                O Zero de {nicknameOf(game, hints.nilAtRiskId)} está em risco.
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              A carta ou o número com brilho dourado é o sugerido. O lance
              sugerido usa só a sua mão.
            </p>
          </>
        )
      }
      rules={ESPADAS_RULE_SECTIONS}
      history={game.history}
      historyTitle="Histórico da partida"
      leaveNotice={sideWords(game).leaveNotice}
    />
  )
}
