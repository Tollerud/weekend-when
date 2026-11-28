'use client'

import { Logo } from '@/components/shared/logo'
import SupportBeerWidget from '@/components/SupportBeerWidget'
import { useLanguage } from '@/contexts/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t pt-5 text-xs text-muted-foreground">
      <a
        href="https://tollerud.no"
        className="flex items-center gap-2 underline-offset-4 hover:text-foreground hover:underline"
      >
        <Logo size={18} />
        {t.footer.tollerudProject}
      </a>
      <SupportBeerWidget />
    </footer>
  )
}
