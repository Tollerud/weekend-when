'use client'

import { useMemo, useState } from 'react'

import { useLanguage } from '@/contexts/LanguageContext'
import type { AppLanguage } from '@/lib/languageCountry'
import { HOLIDAY_COUNTRY_OPTIONS, type HolidayCountryCode } from '@/lib/holidayRegions'

const LANGUAGE_CODES = ['no', 'en', 'is', 'sv', 'da', 'fi'] as const satisfies readonly AppLanguage[]

const LANGUAGE_FLAGS: Record<AppLanguage, string> = {
  no: '🇳🇴',
  en: '🇬🇧',
  is: '🇮🇸',
  sv: '🇸🇪',
  da: '🇩🇰',
  fi: '🇫🇮',
}
import {
  formatWeekendStartTime,
  WEEKEND_START_HOUR_OPTIONS,
  type WeekendStartHour,
} from '@/lib/weekendStartHour'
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

function sectionTitleClassName() {
  return 'px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 border-b dark:border-gray-700'
}

function optionButtonClassName(selected: boolean) {
  return `w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm dark:text-gray-200 text-gray-900 ${
    selected ? 'bg-gray-100 dark:bg-gray-700 font-semibold' : ''
  }`
}

interface AppSettingsProps {
  t: Translations
  isDark: boolean
  onThemeToggle: () => void
  weekendStartHour: WeekendStartHour
  setWeekendStartHour: (hour: WeekendStartHour) => void
  regionOverride: HolidayCountryCode | null
  setRegionOverride: (code: HolidayCountryCode | null) => void
}

export default function AppSettings({
  t,
  isDark,
  onThemeToggle,
  weekendStartHour,
  setWeekendStartHour,
  regionOverride,
  setRegionOverride,
}: AppSettingsProps) {
  const { language, setLanguage } = useLanguage()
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
        aria-label={t.settings.chooseTitle}
        aria-expanded={isOpen}
      >
        ⚙️
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} aria-hidden />
          <div className="absolute right-0 bottom-full mb-2 w-72 max-h-[min(70vh,32rem)] overflow-y-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg z-20 border dark:border-gray-700">
            <p className={sectionTitleClassName()}>{t.settings.chooseTitle}</p>

            <p className="px-4 pt-3 pb-1 text-xs text-gray-500 dark:text-gray-400">
              {t.weekendStart.sectionSubtitle}
            </p>
            {WEEKEND_START_HOUR_OPTIONS.map((hour) => (
              <button
                key={hour}
                type="button"
                onClick={() => setWeekendStartHour(hour)}
                className={optionButtonClassName(weekendStartHour === hour)}
                aria-label={t.weekendStart.timeOption.replace(
                  '{time}',
                  formatWeekendStartTime(hour, language),
                )}
              >
                {formatWeekendStartTime(hour, language)}
              </button>
            ))}

            <p className={`${sectionTitleClassName()} border-t mt-1`}>{t.languageSelector.chooseTitle}</p>
            {LANGUAGE_CODES.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                className={`${optionButtonClassName(language === code)} flex items-center gap-2`}
              >
                <span className="text-xl" aria-hidden>
                  {LANGUAGE_FLAGS[code]}
                </span>
                <span>{t.languageSelector.languages[code]}</span>
              </button>
            ))}

            <p className={`${sectionTitleClassName()} border-t`}>{t.holidayRegion.chooseTitle}</p>
            <button
              type="button"
              onClick={() => setRegionOverride(null)}
              className={`${optionButtonClassName(regionOverride === null)} flex items-center gap-2`}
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
                onClick={() => setRegionOverride(code)}
                className={`${optionButtonClassName(regionOverride === code)} flex items-center gap-2`}
              >
                <span className="text-xl" aria-hidden>
                  {flag}
                </span>
                <span>{regionNames.of(code) ?? code}</span>
              </button>
            ))}

            <p className={`${sectionTitleClassName()} border-t`}>{t.settings.theme}</p>
            <button
              type="button"
              onClick={onThemeToggle}
              className={`${optionButtonClassName(false)} flex items-center gap-2`}
            >
              <span className="text-xl" aria-hidden>
                {isDark ? '☀️' : '🌙'}
              </span>
              <span>{isDark ? t.settings.themeLight : t.settings.themeDark}</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}
