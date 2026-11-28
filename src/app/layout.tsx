import type { Metadata, Viewport } from 'next'
import { Hanken_Grotesk, JetBrains_Mono } from 'next/font/google'
import { LanguageProvider } from '@/contexts/LanguageContext'
import './globals.css'

const sans = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-sans' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f7f5' },
    { media: '(prefers-color-scheme: dark)', color: '#111214' },
  ],
}

// Pick the theme before first paint: a saved choice wins, otherwise follow the system.
const themeScript = `try{var s=localStorage.getItem('theme');var d=s?s==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}`

export const metadata: Metadata = {
  metadataBase: new URL('https://helg.tollerud.no'),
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
    <html lang="no" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}
