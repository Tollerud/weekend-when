import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Script from 'next/script'
import { LanguageProvider } from '@/contexts/LanguageContext'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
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
    <html lang="no" suppressHydrationWarning className={inter.variable}>
      <body className={inter.className}>
        <Script
          src="https://analytics.tollerud.no/script.js"
          data-website-id="d4a16b3e-26fb-4de4-ade5-e1541d812489"
          strategy="afterInteractive"
        />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  )
}
