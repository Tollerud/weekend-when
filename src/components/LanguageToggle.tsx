'use client'

import { useLanguage } from '@/contexts/LanguageContext'

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage()

  return (
    <button
      onClick={() => setLanguage(language === 'no' ? 'en' : 'no')}
      className="p-3 rounded-full dark:bg-gray-800 bg-gray-200 dark:text-white text-gray-900 hover:opacity-80 transition-opacity text-sm font-medium"
      aria-label="Toggle language"
    >
      {language === 'no' ? 'EN' : 'NO'}
    </button>
  )
}
