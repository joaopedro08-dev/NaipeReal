import type { Metadata, Viewport } from "next"
import { Fraunces, Geist_Mono, Public_Sans } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { SEAT_BOOT_SCRIPT } from "@/lib/game/infrastructure/local-seat-store"
import { SITE_URL } from "@/lib/site"
import { cn } from "@/lib/utils"
import { MotionConfig } from "framer-motion"

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-heading",
  axes: ["SOFT"],
})

const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Naipe Real",
  description:
    "Jogue Truco Paulista, Truco Mineiro, Rouba Monte, Poker, Espadas, Paciência e outros jogos de baralho online, no PC ou no celular.",
  openGraph: {
    title: "Naipe Real",
    description:
      "Salas privadas para jogar baralho com os amigos: Rouba Monte, Truco Paulista, Truco Mineiro, Três Trincas, Poker, Cacheta, Blackjack, Mau-Mau, Espadas e Paciência.",
    type: "website",
    locale: "pt_BR",
  },
  twitter: { card: "summary" },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0e3b2e" },
    { media: "(prefers-color-scheme: dark)", color: "#082219" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        publicSans.variable,
        fraunces.variable
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SEAT_BOOT_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <MotionConfig reducedMotion={process.env.NODE_ENV === "production" ? "user" : "never"}>
            {children}
          </MotionConfig>
        </ThemeProvider>
      </body>
    </html>
  )
}
