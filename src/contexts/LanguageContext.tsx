'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'

type Language = 'no' | 'en' | 'is' | 'sv' | 'da' | 'fi'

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
    // Check route for language first
    if (pathname.startsWith('/en')) return 'en'
    if (pathname.startsWith('/is')) return 'is'
    if (pathname.startsWith('/sv')) return 'sv'
    if (pathname.startsWith('/da')) return 'da'
    if (pathname.startsWith('/fi')) return 'fi'
    return 'no'
  })

  useEffect(() => {
    // If on root path, check localStorage and redirect to saved language
    if (pathname === '/' && typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('language-preference') as Language | null
      if (savedLang && savedLang !== 'no' && ['en', 'is', 'sv', 'da', 'fi'].includes(savedLang)) {
        router.replace(`/${savedLang}`)
        return
      }
    }

    // Update language based on pathname
    if (pathname.startsWith('/en')) {
      setLanguageState('en')
      if (typeof window !== 'undefined') {
        localStorage.setItem('language-preference', 'en')
      }
    } else if (pathname.startsWith('/is')) {
      setLanguageState('is')
      if (typeof window !== 'undefined') {
        localStorage.setItem('language-preference', 'is')
      }
    } else if (pathname.startsWith('/sv')) {
      setLanguageState('sv')
      if (typeof window !== 'undefined') {
        localStorage.setItem('language-preference', 'sv')
      }
    } else if (pathname.startsWith('/da')) {
      setLanguageState('da')
      if (typeof window !== 'undefined') {
        localStorage.setItem('language-preference', 'da')
      }
    } else if (pathname.startsWith('/fi')) {
      setLanguageState('fi')
      if (typeof window !== 'undefined') {
        localStorage.setItem('language-preference', 'fi')
      }
    } else if (pathname === '/') {
      setLanguageState('no')
      if (typeof window !== 'undefined') {
        localStorage.setItem('language-preference', 'no')
      }
    }
  }, [pathname, router])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('language-preference', lang)
    }
    // Navigate to appropriate route
    if (lang === 'no') {
      router.push('/')
    } else {
      router.push(`/${lang}`)
    }
  }

  const translations = (() => {
    switch (language) {
      case 'en': return require('../locales/en').translations
      case 'is': return require('../locales/is').translations
      case 'sv': return require('../locales/sv').translations
      case 'da': return require('../locales/da').translations
      case 'fi': return require('../locales/fi').translations
      default: return require('../locales/no').translations
    }
  })()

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
