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

export const VIDEO_UPLOAD_DATE = "2026-12-05"

export const SITE_VIDEO: GameVideo = {
  id: "site",
  title: "O Naipe Real em menos de 3 minutos",
  summary:
    "Da sala criada ao link no grupo, dos dez jogos à mesa que cabe em qualquer tela.",
  durationSeconds: 177,
  sizeMegabytes: 14,
  chapters: [
    { time: 0, label: "Por que existe" },
    { time: 26, label: "Criar a sala" },
    { time: 43, label: "Mandar no grupo" },
    { time: 55, label: "Dar as cartas" },
    { time: 69, label: "Dez jogos" },
    { time: 87, label: "Em qualquer tela" },
    { time: 99, label: "Regras da casa" },
    { time: 166, label: "Monte a mesa" },
  ],
}

export const GAME_VIDEOS: Readonly<Partial<Record<GameId, GameVideo>>> = {
  "rouba-monte": {
    id: "rouba-monte",
    title: "Como jogar Rouba Monte",
    summary:
      "Capturar, pôr no monte, roubar e descartar, com um 7 como exemplo.",
    durationSeconds: 195,
    sizeMegabytes: 13,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 15, label: "No celular" },
      { time: 29, label: "Objetivo" },
      { time: 65, label: "Capturar" },
      { time: 83, label: "Pôr no monte" },
      { time: 94, label: "Roubar" },
      { time: 116, label: "Descartar" },
      { time: 162, label: "Fim da partida" },
    ],
  },
  "truco-paulista": {
    id: "truco-paulista",
    title: "Como jogar Truco Paulista",
    summary:
      "A força das cartas, a manilha pela vira e a escada do truco até 12.",
    durationSeconds: 219,
    sizeMegabytes: 14,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 11, label: "No celular" },
      { time: 24, label: "Times e pontos" },
      { time: 45, label: "Força das cartas" },
      { time: 62, label: "Manilha" },
      { time: 85, label: "Rodadas" },
      { time: 126, label: "Truco, seis, nove e doze" },
      { time: 167, label: "Mão de onze" },
      { time: 190, label: "Tempo e dicas" },
    ],
  },
  "truco-mineiro": {
    id: "truco-mineiro",
    title: "Como jogar Truco Mineiro",
    summary:
      "As quatro manilhas fixas, a carta encoberta, o truco até 12 e a mão de dez.",
    durationSeconds: 287,
    sizeMegabytes: 19,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 17, label: "No celular" },
      { time: 36, label: "Times e pontos" },
      { time: 52, label: "Manilhas fixas" },
      { time: 79, label: "Cartas comuns" },
      { time: 100, label: "Rodadas" },
      { time: 130, label: "Empates" },
      { time: 155, label: "Truco, seis, nove e doze" },
      { time: 181, label: "Carta encoberta" },
      { time: 212, label: "Mão de dez" },
      { time: 230, label: "Mão de ferro" },
      { time: 249, label: "Tempo e dicas" },
    ],
  },
  "tres-trincas": {
    id: "tres-trincas",
    title: "Como jogar Três Trincas",
    summary: "O coringa, o vira morto e a mão que encolhe de 7 até zero.",
    durationSeconds: 161,
    sizeMegabytes: 11,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 16, label: "No celular" },
      { time: 28, label: "Trinca" },
      { time: 40, label: "Coringa" },
      { time: 55, label: "Vira morto" },
      { time: 71, label: "Sua vez" },
      { time: 84, label: "Baixar" },
      { time: 99, label: "A mão encolhe" },
      { time: 114, label: "Tempo e saída" },
    ],
  },
  "poker-texas-holdem": {
    id: "poker-texas-holdem",
    title: "Como jogar Poker Texas Hold'em",
    summary:
      "Uma mão do início ao showdown, com a hierarquia dos jogos e os potes paralelos.",
    durationSeconds: 196,
    sizeMegabytes: 12,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 13, label: "No celular" },
      { time: 40, label: "Botão e blinds" },
      { time: 64, label: "Flop, turn e river" },
      { time: 82, label: "Sua vez" },
      { time: 97, label: "Hierarquia dos jogos" },
      { time: 129, label: "Showdown" },
      { time: 151, label: "Potes paralelos" },
    ],
  },
  cacheta: {
    id: "cacheta",
    title: "Como jogar Cacheta",
    summary:
      "Jogos em trincas e sequências, o coringa do vira e a batida limpa.",
    durationSeconds: 164,
    sizeMegabytes: 11,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 13, label: "No celular" },
      { time: 27, label: "Pontos" },
      { time: 49, label: "Jogos" },
      { time: 67, label: "Coringa" },
      { time: 86, label: "Sua vez" },
      { time: 98, label: "Bater" },
      { time: 113, label: "Bater limpo" },
      { time: 125, label: "Monte e tempo" },
    ],
  },
  blackjack: {
    id: "blackjack",
    title: "Como jogar Blackjack",
    summary:
      "A soma até 21, dobrar, dividir, seguro e quanto cada resultado paga.",
    durationSeconds: 229,
    sizeMegabytes: 14,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 14, label: "No celular" },
      { time: 26, label: "Objetivo" },
      { time: 38, label: "Valores" },
      { time: 60, label: "Aposta" },
      { time: 78, label: "Pedir ou parar" },
      { time: 97, label: "Dobrar, dividir e seguro" },
      { time: 156, label: "A banca" },
      { time: 176, label: "Pagamento" },
    ],
  },
  "mau-mau": {
    id: "mau-mau",
    title: "Como jogar Mau-Mau",
    summary:
      "Mesmo naipe ou mesmo valor, as cartas especiais e a hora de avisar o Mau.",
    durationSeconds: 212,
    sizeMegabytes: 13,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 13, label: "No celular" },
      { time: 26, label: "Objetivo" },
      { time: 41, label: "Sua vez" },
      { time: 60, label: "Comprar" },
      { time: 78, label: "O 7 e o 8" },
      { time: 113, label: "Valete e Ás" },
      { time: 142, label: "Avise o Mau" },
      { time: 166, label: "Monte e tempo" },
    ],
  },
  espadas: {
    id: "espadas",
    title: "Como jogar Espadas",
    summary:
      "Times de um, dois ou três, o lance, o trunfo de espadas e a conta dos sacos.",
    durationSeconds: 234,
    sizeMegabytes: 14,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 12, label: "No celular" },
      { time: 27, label: "Times e meta" },
      { time: 58, label: "Lances e Zero" },
      { time: 82, label: "Naipe e trunfo" },
      { time: 124, label: "Espadas quebradas" },
      { time: 140, label: "Pontos" },
      { time: 178, label: "Sacos" },
      { time: 195, label: "Tempo e saída" },
    ],
  },
  paciencia: {
    id: "paciencia",
    title: "Como jogar Paciência",
    summary:
      "As sete colunas, o monte, as fundações e o desfazer, numa partida só sua.",
    durationSeconds: 233,
    sizeMegabytes: 15,
    chapters: [
      { time: 0, label: "Abertura" },
      { time: 14, label: "Na tela" },
      { time: 37, label: "A distribuição" },
      { time: 53, label: "Objetivo" },
      { time: 69, label: "Cores alternadas" },
      { time: 86, label: "Mover sequências" },
      { time: 100, label: "Coluna vazia" },
      { time: 113, label: "Fundações" },
      { time: 124, label: "O monte" },
      { time: 142, label: "Jogar no toque" },
      { time: 156, label: "Desfazer e dica" },
      { time: 183, label: "Sem relógio" },
      { time: 206, label: "Completar e vencer" },
    ],
  },
}

export const videoSource = (video: GameVideo): string =>
  `/videos/${video.id}.mp4`

export const videoCaptions = (video: GameVideo): string =>
  `/videos/${video.id}.vtt`

export const videoOf = (gameId: GameId): GameVideo | null =>
  GAME_VIDEOS[gameId] ?? null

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
