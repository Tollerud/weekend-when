import type { AppLanguage } from './languageCountry'

export const WEEKEND_START_HOUR_OPTIONS = [12, 13, 14, 15, 16, 17] as const

export type WeekendStartHour = (typeof WEEKEND_START_HOUR_OPTIONS)[number]

export const DEFAULT_WEEKEND_START_HOUR: WeekendStartHour = 16

const STORAGE_KEY = 'weekend-start-hour'

export function isWeekendStartHour(value: number): value is WeekendStartHour {
  return (WEEKEND_START_HOUR_OPTIONS as readonly number[]).includes(value)
}

/** Formats a weekend-start hour for display (12h for English, 24h for Nordic locales). */
export function formatWeekendStartTime(hour: number, language: AppLanguage = 'no'): string {
  if (language === 'en') {
    const date = new Date(2000, 0, 1, hour, 0, 0)
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date)
  }
  return `${String(hour).padStart(2, '0')}:00`
}

export function readWeekendStartHourFromStorage(): WeekendStartHour {
  if (typeof window === 'undefined') return DEFAULT_WEEKEND_START_HOUR
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_WEEKEND_START_HOUR
    const parsed = Number.parseInt(raw, 10)
    return isWeekendStartHour(parsed) ? parsed : DEFAULT_WEEKEND_START_HOUR
  } catch {
    return DEFAULT_WEEKEND_START_HOUR
  }
}

export function writeWeekendStartHourToStorage(hour: WeekendStartHour): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(hour))
  } catch {
    // ignore
  }
}
