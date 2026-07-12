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
      className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900"
      classNameLogo="h-5 w-5 text-black dark:text-[#ffff00]"
      classNameText="text-gray-600 dark:text-gray-400"
      classNameLink="underline decoration-[#ffff00] decoration-[3px] underline-offset-[4px] hover:opacity-80 transition-opacity"
    />
  )
}
