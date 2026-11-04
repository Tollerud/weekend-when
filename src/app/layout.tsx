import type { Metadata } from 'next'
import { Hanken_Grotesk, JetBrains_Mono } from 'next/font/google'
import { LanguageProvider } from '@/contexts/LanguageContext'
import './globals.css'

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'Er det helg?',
  description: 'Lurer du på om det er helg snart? Se nedtellinger til de viktigste dagene i uka. Følg med, det nærmer seg alltid helg!',
  openGraph: {
    title: 'Er det helg?',
    description: 'Lurer du på om det er helg snart? Se nedtellinger til de viktigste dagene i uka. Følg med, det nærmer seg alltid helg!',
    url: 'https://helg.tollerud.no',
    siteName: 'Er det helg?',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Er det helg?',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Er det helg?',
    description: 'Lurer du på om det er helg snart? Se nedtellinger til de viktigste dagene i uka. Følg med, det nærmer seg alltid helg!',
    images: ['/og-image.png'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="no" suppressHydrationWarning className={`${hankenGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body className={`${hankenGrotesk.className} bg-[var(--theme-background)] text-[var(--theme-foreground)]`}>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}
