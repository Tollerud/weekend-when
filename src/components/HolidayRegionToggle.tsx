'use client'

import { useMemo, useState } from 'react'

import type { AppLanguage } from '@/lib/languageCountry'
import { HOLIDAY_COUNTRY_OPTIONS, type HolidayCountryCode } from '@/lib/holidayRegions'
import type { Translations } from '@/types/translations'

function intlLocale(language: AppLanguage): string {
  switch (language) {
    case 'no':
      return 'nb-NO'
    case 'sv':
      return 'sv-SE'
    case 'da':
      return 'da-DK'
    case 'fi':
      return 'fi-FI'
    case 'is':
      return 'is-IS'
    default:
      return 'en-GB'
  }
}

interface HolidayRegionToggleProps {
  language: AppLanguage
  t: Translations
  regionOverride: HolidayCountryCode | null
  setRegionOverride: (code: HolidayCountryCode | null) => void
}

export default function HolidayRegionToggle({
  language,
  t,
  regionOverride,
  setRegionOverride,
}: HolidayRegionToggleProps) {
  const [isOpen, setIsOpen] = useState(false)

  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([intlLocale(language)], { type: 'region' })
    } catch {
      return new Intl.DisplayNames(['en-GB'], { type: 'region' })
    }
  }, [language])

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-3 rounded-full dark:bg-gray-800 bg-gray-200 dark:text-white text-gray-900 hover:opacity-80 transition-opacity text-lg"
        aria-label={t.holidayRegion.chooseTitle}
        aria-expanded={isOpen}
      >
        📆
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} aria-hidden />
          <div className="absolute right-0 bottom-full mb-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-20 border dark:border-gray-700 overflow-hidden">
            <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
              {t.holidayRegion.chooseTitle}
            </p>
            <button
              type="button"
              onClick={() => {
                setRegionOverride(null)
                setIsOpen(false)
              }}
              className={`w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 text-sm dark:text-gray-200 text-gray-900 ${
                regionOverride === null ? 'bg-gray-100 dark:bg-gray-700' : ''
              }`}
            >
              <span className="text-xl" aria-hidden>
                🌍
              </span>
              <span>{t.holidayRegion.sameAsLanguage}</span>
            </button>
            {HOLIDAY_COUNTRY_OPTIONS.map(({ code, flag }) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setRegionOverride(code)
                  setIsOpen(false)
                }}
                className={`w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 text-sm dark:text-gray-200 text-gray-900 ${
                  regionOverride === code ? 'bg-gray-100 dark:bg-gray-700' : ''
                }`}
              >
                <span className="text-xl" aria-hidden>
                  {flag}
                </span>
                <span>{regionNames.of(code) ?? code}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
