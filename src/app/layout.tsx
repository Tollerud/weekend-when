import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Weekend When',
  description: 'Real-time weekend countdown with Oslo time',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="no" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
