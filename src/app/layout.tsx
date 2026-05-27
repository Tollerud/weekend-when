import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { LanguageProvider } from '@/contexts/LanguageContext'
import CookieConsentClient from '@/components/CookieConsentClient'
import SupportBeerWidget from '@/components/SupportBeerWidget'
import 'vanilla-cookieconsent/dist/cookieconsent.css'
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
        <CookieConsentClient />
        <LanguageProvider>
          {children}
          <SupportBeerWidget />
        </LanguageProvider>
      </body>
    </html>
  )
}
