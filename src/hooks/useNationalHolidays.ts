'use client'

import { useEffect, useState } from 'react'

import type { AppLanguage } from '@/lib/languageCountry'
import type { HolidayEntry } from '@/lib/holidayTypes'

/**
 * Loads public holidays (by local calendar date → display name) for a country via Nager.Date.
 * Proxied through `/api/holidays` with long server-side caching.
 * @param year - calendar year to load (defaults to current year). Pass when simulating another year (e.g. testing page).
 */
export function useNationalHolidays(
  countryCode: string,
  language: AppLanguage,
  year?: number,
): Record<string, HolidayEntry> {
  const [byDate, setByDate] = useState<Record<string, HolidayEntry>>({})

  useEffect(() => {
    let cancelled = false
    const y = year ?? new Date().getFullYear()
    const locale = language === 'en' ? 'en' : 'local'
    const url = `/api/holidays?country=${encodeURIComponent(countryCode)}&year=${y}&locale=${locale}`
    fetch(url)
      .then((r) => r.json())
      .then((data: { byDate?: Record<string, HolidayEntry> }) => {
        if (!cancelled && data.byDate && typeof data.byDate === 'object') {
          setByDate(data.byDate)
        }
      })
      .catch(() => {
        if (!cancelled) setByDate({})
      })
    return () => {
      cancelled = true
    }
  }, [countryCode, language, year])

  return byDate
}
