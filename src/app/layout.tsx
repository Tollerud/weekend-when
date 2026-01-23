import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { LanguageProvider } from '@/contexts/LanguageContext'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Helg',
  description: 'Når er det helg?',
  openGraph: {
    title: 'Helg',
    description: 'Når er det helg?',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Helg',
    description: 'Når er det helg?',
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
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  )
}
