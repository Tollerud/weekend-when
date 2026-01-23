'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { useState } from 'react'

const languages = [
  { code: 'no' as const, flag: '🇳🇴', name: 'Norsk' },
  { code: 'en' as const, flag: '🇬🇧', name: 'English' },
  { code: 'is' as const, flag: '🇮🇸', name: 'Íslenska' },
  { code: 'sv' as const, flag: '🇸🇪', name: 'Svenska' },
  { code: 'da' as const, flag: '🇩🇰', name: 'Dansk' },
  { code: 'fi' as const, flag: '🇫🇮', name: 'Suomi' },
]

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  
  const currentLang = languages.find(l => l.code === language) || languages[0]

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-3 rounded-full dark:bg-gray-800 bg-gray-200 dark:text-white text-gray-900 hover:opacity-80 transition-opacity text-lg"
        aria-label="Change language"
        aria-expanded={isOpen}
      >
        {currentLang.flag}
      </button>
      
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 bottom-full mb-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-20 border dark:border-gray-700">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code)
                  setIsOpen(false)
                }}
                className={`w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 ${
                  language === lang.code ? 'bg-gray-100 dark:bg-gray-700' : ''
                }`}
              >
                <span className="text-xl">{lang.flag}</span>
                <span className="text-sm dark:text-gray-200 text-gray-900">{lang.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
