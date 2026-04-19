import type { Metadata } from 'next'
import { Playfair_Display, JetBrains_Mono, Inter } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  weight: ['300', '400', '500'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'PHI Aéronautique — The Air Showroom',
  description: 'Plateforme de visualisation 3D haute fidélité de la flotte PHI Aéronautique.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${playfair.variable} ${jetbrains.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  )
}
