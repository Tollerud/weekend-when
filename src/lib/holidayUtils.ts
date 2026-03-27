import type { HolidayEntry } from './holidayTypes'

/** Next calendar date after `isoDate` (yyyy-MM-dd) that has a public holiday label. */
export function findNextHolidayAfter(
  isoDate: string,
  holidayByDate: Record<string, HolidayEntry>,
): ({ date: string } & HolidayEntry) | undefined {
  const keys = Object.keys(holidayByDate)
    .filter((d) => d > isoDate)
    .sort()
  const date = keys[0]
  if (!date) return undefined
  const entry = holidayByDate[date]
  if (!entry?.label?.trim()) return undefined
  return { date, label: entry.label.trim(), nameEn: entry.nameEn.trim() }
}
