'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'

type Language = 'no' | 'en'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: typeof import('../locales/no').translations
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [language, setLanguageState] = useState<Language>(() => {
    // Check if we're on /en route
    if (pathname.startsWith('/en')) {
      return 'en'
    }
    return 'no'
  })

  useEffect(() => {
    // Update language based on pathname
    if (pathname.startsWith('/en')) {
      setLanguageState('en')
    } else {
      setLanguageState('no')
    }
  }, [pathname])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    if (lang === 'en') {
      router.push('/en')
    } else {
      router.push('/')
    }
  }

  const translations = language === 'en' 
    ? require('../locales/en').translations
    : require('../locales/no').translations

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translations }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
