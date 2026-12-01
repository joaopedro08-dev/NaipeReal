"use client"

import { Share2 } from "lucide-react"
import { toast } from "sonner"

import { GameButton } from "@/components/game/game-button"

const canShare = (text: string): boolean =>
  typeof navigator.share === "function" &&
  (typeof navigator.canShare !== "function" || navigator.canShare({ text }))

const copy = async (text: string): Promise<void> => {
  if (!navigator.clipboard) {
    toast.error("Este navegador bloqueou a cópia", {
      description: "Abra o site em https para copiar o resultado.",
    })
    return
  }
  try {
    await navigator.clipboard.writeText(text)
    toast.success("Resultado copiado", {
      description: "Cole no grupo da partida.",
    })
  } catch {
    toast.error("Não foi possível copiar o resultado")
  }
}

export function ShareResultButton({ text }: { text: string }) {
  const share = async () => {
    if (!canShare(text)) return copy(text)
    try {
      await navigator.share({ text })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        await copy(text)
      }
    }
  }

  return (
    <GameButton variant="outline" onClick={share} className="w-full">
      <Share2 aria-hidden />
      Compartilhar resultado
    </GameButton>
  )
}
