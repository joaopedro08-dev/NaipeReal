"use client"

import { Flag, Lightbulb, RotateCcw, Sparkles, Undo2 } from "lucide-react"

import { GameButton } from "@/components/game/game-button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import type {
  PacienciaAction,
  PacienciaState,
} from "@/lib/game/domain/paciencia/types"
import { gameSession } from "@/lib/game/session"

const STACKED =
  "h-14 flex-col gap-0.5 px-1 text-xs sm:h-12 sm:flex-row sm:gap-2 sm:text-sm short:h-11 short:flex-row short:gap-1.5"

const startOver = async () => {
  const refusal = await gameSession.playAction({ type: "giveUp" })
  if (refusal === null) await gameSession.startMatch()
}

function Confirmed({
  trigger,
  title,
  description,
  confirm,
  onConfirm,
}: {
  trigger: React.ReactNode
  title: string
  description: string
  confirm: string
  onConfirm: () => void
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-sm/relaxed">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 text-sm">
            Continuar jogando
          </AlertDialogCancel>
          <AlertDialogAction className="h-11 text-sm" onClick={onConfirm}>
            {confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function StuckNotice() {
  return (
    <p
      role="alert"
      data-stuck
      className="rounded-xl bg-felt-abyss px-3 py-2 text-center text-sm ring-1 ring-gold/70"
    >
      <strong className="block font-heading text-base text-gold">
        Sem jogadas que avancem
      </strong>
      Desfaça algumas jogadas para tentar outro caminho, ou desista.
    </p>
  )
}

export function PacienciaDock({
  game,
  busy,
  hintsOn,
  onHint,
  onAction,
}: {
  game: PacienciaState
  busy: boolean
  hintsOn: boolean
  onHint: () => void
  onAction: (action: PacienciaAction) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      {game.moves.complete && (
        <GameButton
          tone="gold"
          disabled={busy}
          onClick={() => onAction({ type: "complete" })}
          className="min-h-12 w-full text-base"
        >
          <Sparkles aria-hidden />
          Completar sozinho
        </GameButton>
      )}
      <div className="grid auto-cols-fr grid-flow-col gap-1.5 sm:gap-2">
        <GameButton
          tone={game.stuck ? "gold" : "felt"}
          disabled={busy || !game.moves.undo}
          onClick={() => onAction({ type: "undo" })}
          className={STACKED}
        >
          <Undo2 aria-hidden />
          Desfazer
        </GameButton>
        {hintsOn && (
          <GameButton disabled={busy} onClick={onHint} className={STACKED}>
            <Lightbulb aria-hidden />
            Dica
          </GameButton>
        )}
        <Confirmed
          title="Começar outra partida?"
          description="A mesa atual é abandonada e as cartas são embaralhadas de novo."
          confirm="Nova partida"
          onConfirm={() => void startOver()}
          trigger={
            <GameButton disabled={busy} className={STACKED}>
              <RotateCcw aria-hidden />
              Nova
              <span className="sr-only">partida</span>
            </GameButton>
          }
        />
        <Confirmed
          title="Desistir desta partida?"
          description="A partida termina agora, sem contar vitória. Você pode jogar de novo em seguida."
          confirm="Desistir"
          onConfirm={() => onAction({ type: "giveUp" })}
          trigger={
            <GameButton disabled={busy} className={STACKED}>
              <Flag aria-hidden />
              Desistir
            </GameButton>
          }
        />
      </div>
    </div>
  )
}
