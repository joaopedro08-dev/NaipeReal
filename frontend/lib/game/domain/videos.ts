import type { GameId } from "@/lib/game/domain/types"

export type VideoId = GameId | "site"

export interface VideoChapter {
  readonly time: number
  readonly label: string
}

export interface GameVideo {
  readonly id: VideoId
  readonly title: string
  readonly summary: string
  readonly durationSeconds: number
  readonly sizeMegabytes: number
  readonly chapters: readonly VideoChapter[]
}

export const VIDEO_UPLOAD_DATE = "2026-12-03"

export const SITE_VIDEO: GameVideo = {
  id: "site",
  title: "O Naipe Real em 2 minutos",
  summary:
    "Da sala criada ao link no grupo, da primeira carta dada às regras da casa.",
  durationSeconds: 146,
  sizeMegabytes: 10,
  chapters: [
    { time: 0, label: "Por que existe" },
    { time: 18, label: "Criar a sala" },
    { time: 33, label: "Mandar no grupo" },
    { time: 44, label: "Dar as cartas" },
    { time: 57, label: "Oito jogos" },
    { time: 74, label: "Regras da casa" },
    { time: 134, label: "Monte a mesa" },
  ],
}

export const GAME_VIDEOS: Readonly<Record<GameId, GameVideo>> = {
  "rouba-monte": {
    id: "rouba-monte",
    title: "Como jogar Rouba Monte",
    summary:
      "Capturar, pôr no monte, roubar e descartar, com um 7 como exemplo.",
    durationSeconds: 139,
    sizeMegabytes: 9,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 14, label: "Objetivo" },
      { time: 45, label: "Capturar" },
      { time: 59, label: "Pôr no monte" },
      { time: 69, label: "Roubar" },
      { time: 85, label: "Descartar" },
      { time: 114, label: "Fim da partida" },
    ],
  },
  "truco-paulista": {
    id: "truco-paulista",
    title: "Como jogar Truco Paulista",
    summary:
      "A força das cartas, a manilha pela vira e a escada do truco até 12.",
    durationSeconds: 153,
    sizeMegabytes: 10,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 14, label: "Times e pontos" },
      { time: 35, label: "Força das cartas" },
      { time: 48, label: "Manilha" },
      { time: 64, label: "Rodadas" },
      { time: 89, label: "Truco, seis, nove e doze" },
      { time: 118, label: "Mão de onze" },
      { time: 131, label: "Tempo e dicas" },
    ],
  },
  "tres-trincas": {
    id: "tres-trincas",
    title: "Como jogar Três Trincas",
    summary: "O coringa, o vira morto e a mão que encolhe de 7 até zero.",
    durationSeconds: 149,
    sizeMegabytes: 10,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 14, label: "Trinca" },
      { time: 26, label: "Coringa" },
      { time: 40, label: "Vira morto" },
      { time: 56, label: "Sua vez" },
      { time: 69, label: "Baixar" },
      { time: 84, label: "A mão encolhe" },
      { time: 101, label: "Tempo e saída" },
    ],
  },
  "poker-texas-holdem": {
    id: "poker-texas-holdem",
    title: "Como jogar Poker Texas Hold'em",
    summary:
      "Uma mão do início ao showdown, com a hierarquia dos jogos e os potes paralelos.",
    durationSeconds: 149,
    sizeMegabytes: 10,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 25, label: "Botão e blinds" },
      { time: 47, label: "Flop, turn e river" },
      { time: 62, label: "Sua vez" },
      { time: 76, label: "Hierarquia dos jogos" },
      { time: 97, label: "Showdown" },
      { time: 114, label: "Potes paralelos" },
    ],
  },
  cacheta: {
    id: "cacheta",
    title: "Como jogar Cacheta",
    summary:
      "Jogos em trincas e sequências, o coringa do vira e a batida limpa.",
    durationSeconds: 144,
    sizeMegabytes: 10,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 17, label: "Pontos" },
      { time: 39, label: "Jogos" },
      { time: 54, label: "Coringa" },
      { time: 68, label: "Sua vez" },
      { time: 83, label: "Bater" },
      { time: 99, label: "Bater limpo" },
      { time: 110, label: "Monte e tempo" },
    ],
  },
  blackjack: {
    id: "blackjack",
    title: "Como jogar Blackjack",
    summary:
      "A soma até 21, dobrar, dividir, seguro e quanto cada resultado paga.",
    durationSeconds: 155,
    sizeMegabytes: 10,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 14, label: "Objetivo" },
      { time: 26, label: "Valores" },
      { time: 42, label: "Aposta" },
      { time: 56, label: "Pedir ou parar" },
      { time: 72, label: "Dobrar, dividir e seguro" },
      { time: 106, label: "A banca" },
      { time: 119, label: "Pagamento" },
    ],
  },
  "mau-mau": {
    id: "mau-mau",
    title: "Como jogar Mau-Mau",
    summary:
      "Mesmo naipe ou mesmo valor, as cartas especiais e a hora de avisar o Mau.",
    durationSeconds: 162,
    sizeMegabytes: 10,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 14, label: "Objetivo" },
      { time: 26, label: "Sua vez" },
      { time: 40, label: "Comprar" },
      { time: 53, label: "O 7 e o 8" },
      { time: 81, label: "Valete e Ás" },
      { time: 107, label: "Avise o Mau" },
      { time: 126, label: "Monte e tempo" },
    ],
  },
  espadas: {
    id: "espadas",
    title: "Como jogar Espadas",
    summary:
      "O lance, as vazas, o trunfo de espadas e a conta de pontos e sacos.",
    durationSeconds: 161,
    sizeMegabytes: 10,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 14, label: "Duplas e meta" },
      { time: 27, label: "Lances e Zero" },
      { time: 45, label: "Naipe e trunfo" },
      { time: 75, label: "Espadas quebradas" },
      { time: 90, label: "Pontos" },
      { time: 119, label: "Sacos" },
      { time: 134, label: "Tempo e saída" },
    ],
  },
}

export const videoSource = (video: GameVideo): string =>
  `/videos/${video.id}.mp4`

export const videoOf = (gameId: GameId): GameVideo => GAME_VIDEOS[gameId]

export const videoPoster = (video: GameVideo): string =>
  `/videos/${video.id}.jpg`

export const chapterIndexAt = (
  chapters: readonly VideoChapter[],
  seconds: number
): number => {
  let index = 0
  for (const [position, chapter] of chapters.entries()) {
    if (chapter.time <= seconds) index = position
  }
  return index
}

export const formatTimestamp = (seconds: number): string => {
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`
}

export const describeDuration = (seconds: number, spoken = false): string => {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  if (spoken) {
    const unit = minutes === 1 ? "minuto" : "minutos"
    return rest === 0
      ? `${minutes} ${unit}`
      : `${minutes} ${unit} e ${rest} segundos`
  }
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`
}

export const isoDuration = (seconds: number): string =>
  `PT${Math.floor(seconds / 60)}M${seconds % 60}S`
