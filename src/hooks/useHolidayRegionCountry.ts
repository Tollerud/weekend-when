'use client'

import { useCallback, useEffect, useState } from 'react'

import type { AppLanguage } from '@/lib/languageCountry'
import { languageToCountryCode } from '@/lib/languageCountry'
import { HOLIDAY_COUNTRY_CODES, type HolidayCountryCode } from '@/lib/holidayRegions'

const STORAGE_KEY = 'holiday-region-override'

export function useHolidayRegionCountry(language: AppLanguage) {
  const defaultFromLang = languageToCountryCode(language)
  const [override, setOverrideState] = useState<HolidayCountryCode | null>(null)

  useEffect(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY)
      if (v && (HOLIDAY_COUNTRY_CODES as readonly string[]).includes(v)) {
        setOverrideState(v as HolidayCountryCode)
      }
    } catch {
      // ignore
    }
  }, [])

  const setRegionOverride = useCallback((code: HolidayCountryCode | null) => {
    setOverrideState(code)
    try {
      if (code) localStorage.setItem(STORAGE_KEY, code)
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }, [])

  const effectiveCountry = override ?? defaultFromLang

  return {
    effectiveCountry,
    regionOverride: override,
    setRegionOverride,
  }
}
