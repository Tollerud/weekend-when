import { DateTime } from 'luxon'

import { holidayEmoji } from '../lib/holidayEmojis'
import { holidayLabelInCountdown } from '../lib/holidayLabel'
import type { HolidayEntry } from '../lib/holidayTypes'
import type { AppLanguage } from '../lib/languageCountry'
import { DEFAULT_WEEKEND_START_HOUR, formatWeekendStartTime } from '../lib/weekendStartHour'
import { getFridayCountdownSuffixKey, resolveMessageSuffix } from './customDayMessages'
import type { Translations } from '../types/translations'

export interface AppState {
  heroTitle: string
  message: string
  fridayMessage?: string
}

export interface GetAppStateOptions {
  /** Public holiday for today’s date (Nager.Date), if any. */
  holidayForToday?: HolidayEntry
  /** Earliest public holiday strictly after today (same calendar zone as `now`). Used for countdown copy. */
  nextHolidayAfterToday?: { date: string } & HolidayEntry
  /** ISO country code (NO, SE, …) for flag emoji on national days. */
  holidayCountryCode?: string
  /** Hour on Friday when the weekend starts (12–17). Default 16. */
  weekendStartHour?: number
  /** Locale used when formatting weekend start times in countdown copy. */
  language?: AppLanguage
}

export type { Translations }
export type { HolidayEntry } from '../lib/holidayTypes'

interface TimeUnits {
  hours: number
  minutes: number
  seconds: number
}

function resolveWeekendStartHour(options?: GetAppStateOptions): number {
  const hour = options?.weekendStartHour ?? DEFAULT_WEEKEND_START_HOUR
  return hour
}

function countdownUntilWeekendSuffix(
  t: Translations,
  weekendStartHour: number,
  language: AppLanguage,
): string {
  return t.message.countdownUntilWeekend.replace(
    '{time}',
    formatWeekendStartTime(weekendStartHour, language),
  )
}

/**
 * Formats a time unit according to grammar rules
 */
function formatUnit(value: number, singular: string, plural: string): string {
  if (value === 0) return ''
  if (value === 1) return `1 ${singular}`
  return `${value} ${plural}`
}

/**
 * Formats countdown time with grammar
 */
function formatHolidayCountdownSuffix(
  t: Translations,
  label: string,
  nameEn: string,
  countryCode: string,
): string {
  const normalized = holidayLabelInCountdown(label)
  const emoji = holidayEmoji(nameEn, countryCode)
  const phrase = emoji ? `${normalized} ${emoji}` : normalized
  return t.message.countdownUntilHoliday.replace('{holiday}', phrase)
}

/** Whole calendar days from `fromIso` to `toIso` (yyyy-MM-dd). */
function calendarDaysBetween(fromIso: string, toIso: string): number {
  const a = DateTime.fromISO(fromIso).startOf('day')
  const b = DateTime.fromISO(toIso).startOf('day')
  return Math.round(b.diff(a, 'days').as('days'))
}

/** Whole calendar days from now until Saturday 00:00 (weekend start). */
function calendarDaysUntilWeekendStart(now: DateTime): number {
  const today = now.startOf('day')
  const daysUntilSaturday = (6 - now.weekday + 7) % 7
  const saturdayStart = today.plus({ days: daysUntilSaturday })
  return Math.round(saturdayStart.diff(today, 'days').as('days'))
}

/** Prefer “til {next holiday}” over default / lillelørdag when the next day off is soon (same vibe as the countdown to weekend start). */
const NEXT_HOLIDAY_COUNTDOWN_MAX_DAYS = 60

function formatCountdown(hours: number, minutes: number, seconds: number, t: Translations): string {
  const parts: string[] = []
  
  const hoursStr = formatUnit(hours, t.timeUnits.time, t.timeUnits.timer)
  const minutesStr = formatUnit(minutes, t.timeUnits.minutt, t.timeUnits.minutter)
  const secondsStr = seconds === 0 ? `0 ${t.timeUnits.sekunder}` : formatUnit(seconds, t.timeUnits.sekund, t.timeUnits.sekunder)
  
  if (hoursStr) parts.push(hoursStr)
  if (minutesStr) parts.push(minutesStr)
  if (secondsStr) parts.push(secondsStr)
  
  return parts.join(' ')
}

/**
 * Calculates time until Friday at the configured weekend start hour
 */
function getTimeUntilFriday(now: DateTime, weekendStartHour: number): TimeUnits {
  const today = now.weekday // 1 = Monday, 5 = Friday, 7 = Sunday
  
  let daysUntilFriday = (5 - today + 7) % 7
  
  if (today === 5 && now.hour >= weekendStartHour) {
    daysUntilFriday = 7
  }
  
  const target = now
    .startOf('day')
    .plus({ days: daysUntilFriday })
    .set({ hour: weekendStartHour, minute: 0, second: 0, millisecond: 0 })
  
  const diff = target.diff(now, ['hours', 'minutes', 'seconds'])
  
  return {
    hours: Math.floor(diff.hours),
    minutes: Math.floor(diff.minutes % 60),
    seconds: Math.floor(diff.seconds % 60),
  }
}

/**
 * Calculates time until today's weekend start hour (or tomorrow if already past)
 */
function getTimeUntilWeekendStartToday(now: DateTime, weekendStartHour: number): TimeUnits {
  const target = now
    .startOf('day')
    .set({ hour: weekendStartHour, minute: 0, second: 0, millisecond: 0 })
  
  const actualTarget = now.hour >= weekendStartHour ? target.plus({ days: 1 }) : target
  
  const diff = actualTarget.diff(now, ['hours', 'minutes', 'seconds'])
  
  return {
    hours: Math.floor(diff.hours),
    minutes: Math.floor(diff.minutes % 60),
    seconds: Math.floor(diff.seconds % 60),
  }
}

/**
 * Gets the hero title based on current time
 */
function getHeroTitle(now: DateTime, t: Translations, weekendStartHour: number): string {
  const day = now.weekday // 1 = Monday, 7 = Sunday
  const hour = now.hour
  const preBeerHour = weekendStartHour - 1
  
  if (hour >= 0 && hour < 6) {
    return t.heroTitle.zzzz
  }
  
  if (day === 6) {
    return t.heroTitle.whatAreYouDoing
  }
  
  if (day === 7) {
    return t.heroTitle.dreading
  }
  
  if (day === 5 && hour >= weekendStartHour) {
    return t.heroTitle.itsWeekend
  }
  
  if (day === 5 && hour >= preBeerHour && hour < weekendStartHour) {
    return t.heroTitle.preBeer
  }
  
  if (day === 5 && hour >= 6 && hour < preBeerHour) {
    return t.heroTitle.notLongNow
  }
  
  if (day === 4 && hour >= 6 && hour < weekendStartHour) {
    return t.heroTitle.veryClose
  }
  
  if (day >= 1 && day <= 4 && hour >= weekendStartHour) {
    return t.heroTitle.whatAreYouDoing
  }
  
  return t.heroTitle.holdOut
}

/**
 * Gets the primary status message
 */
function getPrimaryMessage(
  now: DateTime,
  t: Translations,
  weekendStartHour: number,
  options?: GetAppStateOptions,
): string {
  const day = now.weekday // 1 = Monday, 7 = Sunday
  const hour = now.hour
  const preBeerHour = weekendStartHour - 1
  const isoDate = now.toISODate()
  const cc = (options?.holidayCountryCode ?? 'NO').toUpperCase()
  const todayEntry = options?.holidayForToday
  const holidaySuffix =
    todayEntry?.label?.trim()
      ? formatHolidayCountdownSuffix(t, todayEntry.label.trim(), todayEntry.nameEn || todayEntry.label, cc)
      : undefined
  
  if (hour >= 0 && hour < 6) {
    return t.message.shouldSleep
  }
  
  if (day === 6) {
    return t.message.saturdayBeer
  }
  
  if (day === 7) {
    return t.message.approachingMonday
  }
  
  if (day === 5 && hour >= weekendStartHour) {
    return t.message.wellDeservedBeer
  }
  
  if (day === 5 && hour >= 6 && hour < weekendStartHour) {
    const time = getTimeUntilWeekendStartToday(now, weekendStartHour)
    const countdown = formatCountdown(time.hours, time.minutes, time.seconds, t)
    const customKey = getFridayCountdownSuffixKey(isoDate)
    if (customKey) {
      return `${t.message.itsJust} ${countdown} ${resolveMessageSuffix(t.message, customKey)}`
    }
    if (holidaySuffix) {
      return `${t.message.itsJust} ${countdown} ${holidaySuffix}`
    }
    return `${t.message.itsJust} ${countdown} ${t.message.countdownToHelg}`
  }
  
  if (hour >= weekendStartHour) {
    return t.message.timeToGoHome
  }
  
  const time = getTimeUntilWeekendStartToday(now, weekendStartHour)
  const countdown = formatCountdown(time.hours, time.minutes, time.seconds, t)
  
  if (holidaySuffix) {
    return `${t.message.itsJust} ${countdown} ${holidaySuffix}`
  }

  const next = options?.nextHolidayAfterToday
  if (next && isoDate) {
    const daysUntil = calendarDaysBetween(isoDate, next.date)
    const daysUntilWeekend = calendarDaysUntilWeekendStart(now)
    const holidayComesBeforeWeekend = daysUntil < daysUntilWeekend
    if (
      daysUntil > 0 &&
      daysUntil <= NEXT_HOLIDAY_COUNTDOWN_MAX_DAYS &&
      holidayComesBeforeWeekend
    ) {
      return `${t.message.itsJust} ${countdown} ${formatHolidayCountdownSuffix(t, next.label, next.nameEn || next.label, cc)}`
    }
  }

  if (day === 3) {
    return `${t.message.itsJust} ${countdown} ${t.message.countdownToLillelørdag}`
  }

  const language = options?.language ?? 'no'
  return `${t.message.itsJust} ${countdown} ${countdownUntilWeekendSuffix(t, weekendStartHour, language)}`
}

/**
 * Gets the Friday countdown message (secondary display)
 */
function getFridayMessage(now: DateTime, t: Translations, weekendStartHour: number): string | undefined {
  const day = now.weekday
  
  if (day === 5) {
    return undefined
  }
  
  const time = getTimeUntilFriday(now, weekendStartHour)
  
  const totalDays = Math.floor(time.hours / 24)
  const remainingHours = time.hours % 24
  
  const parts: string[] = []
  
  if (totalDays === 1) {
    parts.push(`1 ${t.timeUnits.dag}`)
  } else if (totalDays > 1) {
    parts.push(`${totalDays} ${t.timeUnits.dager}`)
  }

  const hoursStr = formatUnit(remainingHours, t.timeUnits.time, t.timeUnits.timer)
  if (hoursStr) parts.push(hoursStr)
  
  return `${t.fridayCountdown.itsHelgOm} ${parts.join(' ')}.`
}

/**
 * Main function to get app state based on the provided time
 */
export function getAppState(now: DateTime, t: Translations, options?: GetAppStateOptions): AppState {
  const weekendStartHour = resolveWeekendStartHour(options)
  return {
    heroTitle: getHeroTitle(now, t, weekendStartHour),
    message: getPrimaryMessage(now, t, weekendStartHour, options),
    fridayMessage: getFridayMessage(now, t, weekendStartHour),
  }
}
