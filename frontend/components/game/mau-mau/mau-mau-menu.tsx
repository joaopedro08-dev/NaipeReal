"use client"

import { MatchMenu } from "@/components/game/table/match-menu"
import { MAU_MAU_RULE_SECTIONS } from "@/lib/game/domain/mau-mau/how-to-play"
import type { MauMauHints, MauMauState } from "@/lib/game/domain/mau-mau/types"
import type { RoomState } from "@/lib/game/domain/types"

const LEAVE_NOTICE =
  "Se você sair agora, suas cartas voltam ao monte e a partida segue sem você."

export function MauMauMenu({
  room,
  game,
  hints,
  hintsEnabled,
  onHintsChange,
}: {
  room: RoomState
  game: MauMauState
  hints: MauMauHints | null
  hintsEnabled: boolean
  onHintsChange: (enabled: boolean) => void
}) {
  return (
    <MatchMenu
      room={room}
      gameId="mau-mau"
      gameName="Mau-Mau"
      subtitle={`${game.stockSize} no monte`}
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
            {hints.lastCardIds.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Atenção: quem está com uma carta só está perto de vencer.
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              A carta com brilho dourado é a sugerida. Com o Valete, o naipe
              sugerido é o que mais aparece na sua mão.
            </p>
          </>
        )
      }
      rules={MAU_MAU_RULE_SECTIONS}
      history={game.history}
      historyTitle="Histórico da partida"
      leaveNotice={LEAVE_NOTICE}
    />
  )
}
