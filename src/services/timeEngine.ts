import { DateTime } from 'luxon'

export interface AppState {
  heroTitle: string
  message: string
  fridayMessage?: string
}

interface TimeUnits {
  hours: number
  minutes: number
  seconds: number
}

/**
 * Formats a time unit according to Norwegian grammar rules
 */
function formatUnit(value: number, singular: string, plural: string): string {
  if (value === 0) return ''
  if (value === 1) return `1 ${singular}`
  return `${value} ${plural}`
}

/**
 * Formats countdown time with Norwegian grammar
 */
function formatCountdown(hours: number, minutes: number, seconds: number): string {
  const parts: string[] = []
  
  const hoursStr = formatUnit(hours, 'time', 'timer')
  const minutesStr = formatUnit(minutes, 'minutt', 'minutter')
  const secondsStr = seconds === 0 ? '0 sekunder' : formatUnit(seconds, 'sekund', 'sekunder')
  
  if (hoursStr) parts.push(hoursStr)
  if (minutesStr) parts.push(minutesStr)
  if (secondsStr) parts.push(secondsStr)
  
  return parts.join(' ')
}

/**
 * Calculates time until Friday 16:00 (Europe/Oslo)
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
 * Calculates time until 16:00 today (Europe/Oslo)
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
function getHeroTitle(now: DateTime): string {
  const day = now.weekday // 1 = Monday, 7 = Sunday
  const hour = now.hour
  
  // Night message (00:00-05:59) - show Zzzzz....
  if (hour >= 0 && hour < 6) {
    return 'Zzzzz....'
  }
  
  // Saturday
  if (day === 6) {
    return 'Hva gjør du her?'
  }
  
  // Sunday
  if (day === 7) {
    return 'Gruer du deg?'
  }
  
  // Friday 16:00+
  if (day === 5 && hour >= 16) {
    return 'Det er helg! 🍻'
  }
  
  // Friday 06:00-15:59
  if (day === 5 && hour >= 6 && hour < 16) {
    return 'Ikke lenge igjen nå 😳'
  }
  
  // Thursday 06:00-15:59
  if (day === 4 && hour >= 6 && hour < 16) {
    return 'Veldig nære!'
  }
  
  // Monday-Thursday 16:00-23:59 (when message is "På tide å bevege seg hjemover nå! 😴")
  if (day >= 1 && day <= 4 && hour >= 16) {
    return 'Hva gjør du her?'
  }
  
  // Default
  return 'Hold ut!'
}

/**
 * Gets the primary status message
 */
function getPrimaryMessage(now: DateTime): string {
  const day = now.weekday // 1 = Monday, 7 = Sunday
  const hour = now.hour
  
  // Night message (00:00-05:59)
  if (hour >= 0 && hour < 6) {
    return 'Du burde sove nå 😴'
  }
  
  // Saturday
  if (day === 6) {
    return 'Det er lørdag, ta deg en øl 🍻'
  }
  
  // Sunday
  if (day === 7) {
    return 'Det nærmer seg mandag 😭'
  }
  
  // Friday 16:00+
  if (day === 5 && hour >= 16) {
    return 'Ta deg en velfortjent øl'
  }
  
  // Friday 06:00-15:59
  if (day === 5 && hour >= 6 && hour < 16) {
    const time = getTimeUntil1600(now)
    const countdown = formatCountdown(time.hours, time.minutes, time.seconds)
    return `Det er bare ${countdown} til helg 🍾`
  }
  
  // Monday-Thursday 16:00-23:59
  if (hour >= 16) {
    return 'På tide å bevege seg hjemover nå! 😴'
  }
  
  // Monday-Thursday 06:00-15:59
  // Countdown message
  const time = getTimeUntil1600(now)
  const countdown = formatCountdown(time.hours, time.minutes, time.seconds)
  
  // Wednesday gets special suffix
  if (day === 3) {
    return `Det er bare ${countdown} til det er lillelørdag 🥳`
  }
  
  // Default countdown
  return `Det er bare ${countdown} til klokken er 16:00.`
}

/**
 * Gets the Friday countdown message (secondary display)
 */
function getFridayMessage(now: DateTime): string | undefined {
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
    parts.push('1 dag')
  } else if (totalDays > 1) {
    parts.push(`${totalDays} dager`)
  }
  
  // Add hours, minutes, seconds (using same format as primary countdown)
  const hoursStr = formatUnit(remainingHours, 'time', 'timer')
  const minutesStr = formatUnit(time.minutes, 'minutt', 'minutter')
  const secondsStr = time.seconds === 0 ? '0 sekunder' : formatUnit(time.seconds, 'sekund', 'sekunder')
  
  if (hoursStr) parts.push(hoursStr)
  if (minutesStr) parts.push(minutesStr)
  if (secondsStr) parts.push(secondsStr)
  
  return `Det er helg om ${parts.join(' ')}`
}

/**
 * Main function to get app state based on current Oslo time
 */
export function getAppState(now: DateTime): AppState {
  // Ensure we're working with Oslo timezone
  const osloNow = now.setZone('Europe/Oslo')
  
  return {
    heroTitle: getHeroTitle(osloNow),
    message: getPrimaryMessage(osloNow),
    fridayMessage: getFridayMessage(osloNow),
  }
}
