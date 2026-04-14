import { DateTime } from 'luxon'

import { holidayEmoji } from '../lib/holidayEmojis'
import { holidayLabelInCountdown } from '../lib/holidayLabel'
import type { HolidayEntry } from '../lib/holidayTypes'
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
}

export type { Translations }
export type { HolidayEntry } from '../lib/holidayTypes'

interface TimeUnits {
  hours: number
  minutes: number
  seconds: number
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

/** Prefer “til {next holiday}” over default / lillelørdag when the next day off is soon (same vibe as the countdown to 16:00). */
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
 * Calculates time until Friday 16:00 in the given timezone
 */
function getTimeUntilFriday(now: DateTime): TimeUnits {
  const today = now.weekday // 1 = Monday, 5 = Friday, 7 = Sunday
  
  // Calculate days until Friday
  let daysUntilFriday = (5 - today + 7) % 7
  
  // If it's Friday and after 16:00, target next Friday
  if (today === 5 && now.hour >= 16) {
    daysUntilFriday = 7
  }
  
  // Target is Friday at 16:00
  const target = now
    .startOf('day')
    .plus({ days: daysUntilFriday })
    .set({ hour: 16, minute: 0, second: 0, millisecond: 0 })
  
  const diff = target.diff(now, ['hours', 'minutes', 'seconds'])
  
  return {
    hours: Math.floor(diff.hours),
    minutes: Math.floor(diff.minutes % 60),
    seconds: Math.floor(diff.seconds % 60),
  }
}

/**
 * Calculates time until 16:00 today in the given timezone
 */
function getTimeUntil1600(now: DateTime): TimeUnits {
  const target = now.startOf('day').set({ hour: 16, minute: 0, second: 0, millisecond: 0 })
  
  // If already past 16:00, target tomorrow 16:00
  const actualTarget = now.hour >= 16 
    ? target.plus({ days: 1 })
    : target
  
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
function getHeroTitle(now: DateTime, t: Translations): string {
  const day = now.weekday // 1 = Monday, 7 = Sunday
  const hour = now.hour
  
  // Night message (00:00-05:59) - show Zzzzz....
  if (hour >= 0 && hour < 6) {
    return t.heroTitle.zzzz
  }
  
  // Saturday
  if (day === 6) {
    return t.heroTitle.whatAreYouDoing
  }
  
  // Sunday
  if (day === 7) {
    return t.heroTitle.dreading
  }
  
  // Friday 16:00+
  if (day === 5 && hour >= 16) {
    return t.heroTitle.itsWeekend
  }
  
  // Friday 15:00-15:59 – pre-beer hour
  if (day === 5 && hour >= 15 && hour < 16) {
    return t.heroTitle.preBeer
  }
  
  // Friday 06:00-14:59
  if (day === 5 && hour >= 6 && hour < 15) {
    return t.heroTitle.notLongNow
  }
  
  // Thursday 06:00-15:59
  if (day === 4 && hour >= 6 && hour < 16) {
    return t.heroTitle.veryClose
  }
  
  // Monday-Thursday 16:00-23:59 (when message is "På tide å bevege seg hjemover nå! 😴")
  if (day >= 1 && day <= 4 && hour >= 16) {
    return t.heroTitle.whatAreYouDoing
  }
  
  // Default
  return t.heroTitle.holdOut
}

/**
 * Gets the primary status message
 */
function getPrimaryMessage(now: DateTime, t: Translations, options?: GetAppStateOptions): string {
  const day = now.weekday // 1 = Monday, 7 = Sunday
  const hour = now.hour
  const isoDate = now.toISODate()
  const cc = (options?.holidayCountryCode ?? 'NO').toUpperCase()
  const todayEntry = options?.holidayForToday
  const holidaySuffix =
    todayEntry?.label?.trim()
      ? formatHolidayCountdownSuffix(t, todayEntry.label.trim(), todayEntry.nameEn || todayEntry.label, cc)
      : undefined
  
  // Night message (00:00-05:59)
  if (hour >= 0 && hour < 6) {
    return t.message.shouldSleep
  }
  
  // Saturday
  if (day === 6) {
    return t.message.saturdayBeer
  }
  
  // Sunday
  if (day === 7) {
    return t.message.approachingMonday
  }
  
  // Friday 16:00+
  if (day === 5 && hour >= 16) {
    return t.message.wellDeservedBeer
  }
  
  // Friday 06:00-15:59
  if (day === 5 && hour >= 6 && hour < 16) {
    const time = getTimeUntil1600(now)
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
  
  // Monday-Thursday 16:00-23:59
  if (hour >= 16) {
    return t.message.timeToGoHome
  }
  
  // Monday-Thursday 06:00-15:59
  // Countdown message
  const time = getTimeUntil1600(now)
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

  // Wednesday gets special suffix
  if (day === 3) {
    return `${t.message.itsJust} ${countdown} ${t.message.countdownToLillelørdag}`
  }

  // Default countdown
  return `${t.message.itsJust} ${countdown} ${t.message.countdownTo1600}`
}

/**
 * Gets the Friday countdown message (secondary display)
 */
function getFridayMessage(now: DateTime, t: Translations): string | undefined {
  const day = now.weekday
  
  // Hide on Friday
  if (day === 5) {
    return undefined
  }
  
  const time = getTimeUntilFriday(now)
  
  // Extract days from total hours
  const totalDays = Math.floor(time.hours / 24)
  const remainingHours = time.hours % 24
  
  const parts: string[] = []
  
  // Add days
  if (totalDays === 1) {
    parts.push(`1 ${t.timeUnits.dag}`)
  } else if (totalDays > 1) {
    parts.push(`${totalDays} ${t.timeUnits.dager}`)
  }

  // Add hours only (no minutes/seconds)
  const hoursStr = formatUnit(remainingHours, t.timeUnits.time, t.timeUnits.timer)
  if (hoursStr) parts.push(hoursStr)
  
  return `${t.fridayCountdown.itsHelgOm} ${parts.join(' ')}.`
}

/**
 * Main function to get app state based on the provided time
 */
export function getAppState(now: DateTime, t: Translations, options?: GetAppStateOptions): AppState {
  return {
    heroTitle: getHeroTitle(now, t),
    message: getPrimaryMessage(now, t, options),
    fridayMessage: getFridayMessage(now, t),
  }
}
