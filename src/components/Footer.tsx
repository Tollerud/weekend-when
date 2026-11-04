'use client'

import { Footer as TollerudFooter } from '@tollerud/footer'

import { useLanguage } from '@/contexts/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()
  return (
    <TollerudFooter
      unstyled
      labels={{
        tollerudProject: t.footer.tollerudProject,
        allRightsReserved: t.footer.allRightsReserved,
      }}
      className="border-t border-[var(--theme-border)] bg-[var(--theme-background)]"
      classNameLogo="h-5 w-5 text-[var(--theme-foreground)] dark:text-[var(--theme-primary)]"
      classNameText="text-[var(--theme-muted)]"
      classNameLink="underline decoration-[var(--theme-primary)] decoration-[3px] underline-offset-[4px] hover:opacity-80 transition-opacity"
    />
  )
}
