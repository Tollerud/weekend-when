'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { useState } from 'react'

const LANGUAGE_CODES = ['no', 'en', 'is', 'sv', 'da', 'fi'] as const
const LANGUAGE_FLAGS: Record<(typeof LANGUAGE_CODES)[number], string> = {
  no: '🇳🇴',
  en: '🇬🇧',
  is: '🇮🇸',
  sv: '🇸🇪',
  da: '🇩🇰',
  fi: '🇫🇮',
}

export default function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-3 rounded-full dark:bg-gray-800 bg-gray-200 dark:text-white text-gray-900 hover:opacity-80 transition-opacity text-lg"
        aria-label={t.languageSelector.chooseTitle}
        aria-expanded={isOpen}
      >
        {LANGUAGE_FLAGS[language]}
      </button>
      
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
            aria-hidden
          />
          <div className="absolute right-0 bottom-full mb-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-20 border dark:border-gray-700 overflow-hidden">
            <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
              {t.languageSelector.chooseTitle}
            </p>
            {LANGUAGE_CODES.map((code) => (
              <button
                type="button"
                key={code}
                onClick={() => {
                  setLanguage(code)
                  setIsOpen(false)
                }}
                className={`w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 text-sm dark:text-gray-200 text-gray-900 ${
                  language === code ? 'bg-gray-100 dark:bg-gray-700' : ''
                }`}
              >
                <span className="text-xl" aria-hidden>{LANGUAGE_FLAGS[code]}</span>
                <span>{t.languageSelector.languages[code]}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
