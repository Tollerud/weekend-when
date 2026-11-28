import { DateTime } from 'luxon'

import { cn } from '@/lib/utils'
import type { HolidayEntry } from '@/lib/holidayTypes'
import type { Translations } from '@/types/translations'

/**
 * Monday to Sunday as seven cells. Time that has passed fills with lime, and the
 * weekend (Friday from the start hour, Saturday, Sunday) is tinted so you can see
 * how far you have left to go.
 */
export default function WeekStrip({
  now,
  locale,
  weekendStartHour,
  holidayByDate,
  caption,
  t,
}: {
  now: DateTime
  locale: string
  weekendStartHour: number
  holidayByDate: Record<string, HolidayEntry>
  caption?: string
  t: Translations
}) {
  const monday = now.startOf('week')
  const dayFraction = (now.hour * 3600 + now.minute * 60 + now.second) / 86400
  const startFraction = weekendStartHour / 24

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = monday.plus({ days: i })
    const iso = date.toISODate() ?? ''
    const isToday = date.hasSame(now, 'day')
    const filled = date < now.startOf('day') ? 1 : isToday ? dayFraction : 0
    return {
      iso,
      name: date.setLocale(locale).toFormat('ccc').replace('.', ''),
      dayOfMonth: date.day,
      weekday: date.weekday,
      isToday,
      filled,
      holiday: holidayByDate[iso],
    }
  })

  return (
    <section aria-label={t.week.title} className="flex flex-col gap-3">
      <p className="eyebrow flex flex-wrap justify-between gap-2 text-muted-foreground">
        <span>{t.week.title}</span>
        {caption && <span>{caption.replace(/\.$/, '')}</span>}
      </p>
      <ol className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {days.map((d) => {
          const weekendFrom = d.weekday === 5 ? startFraction : d.weekday >= 6 ? 0 : 1
          return (
            <li key={d.iso} className="flex min-w-0 flex-col gap-2">
              <div
                className="relative h-12 overflow-hidden rounded-md border bg-card sm:h-16"
                title={d.holiday ? `${t.week.holiday}: ${d.holiday.label}` : undefined}
              >
                {weekendFrom < 1 && (
                  <div
                    aria-hidden
                    className="weekend-stripes absolute inset-y-0 right-0"
                    style={{ left: `${weekendFrom * 100}%` }}
                  />
                )}
                {d.holiday && d.weekday < 6 && <div aria-hidden className="weekend-stripes absolute inset-0" />}
                <div
                  aria-hidden
                  className="absolute inset-y-0 left-0 bg-primary"
                  style={{ width: `${d.filled * 100}%` }}
                />
                {d.isToday && (
                  <div
                    aria-hidden
                    className="absolute inset-y-0 w-0.5 bg-foreground"
                    style={{ left: `calc(${d.filled * 100}% - 1px)` }}
                  />
                )}
                {d.holiday && (
                  <span aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-info" />
                )}
                {d.weekday === 3 && (
                  <span
                    aria-hidden
                    className={cn(
                      'absolute top-1 left-1.5 text-xs leading-none',
                      d.filled > 0.15 ? 'text-primary-foreground' : 'text-primary-text',
                    )}
                  >
                    ✦
                  </span>
                )}
              </div>
              <div className="flex flex-col leading-none">
                <span
                  className={cn(
                    'eyebrow truncate',
                    d.isToday ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {d.name}
                </span>
                <span
                  className={cn(
                    'mt-1 font-mono text-xs tabular-nums',
                    d.isToday ? 'text-primary-text' : 'text-muted-foreground',
                  )}
                >
                  {d.dayOfMonth}
                </span>
              </div>
            </li>
          )
        })}
      </ol>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <li className="flex items-center gap-2">
          <span aria-hidden className="weekend-stripes size-2.5 rounded-[2px] border" />
          {t.week.weekend}
        </li>
        {days.some((d) => d.holiday) && (
          <li className="flex items-center gap-2">
            <span aria-hidden className="size-1.5 rounded-full bg-info" />
            {days
              .filter((d) => d.holiday)
              .map((d) => d.holiday!.label)
              .join(', ')}
          </li>
        )}
        <li className="flex items-center gap-2">
          <span aria-hidden className="text-primary-text">
            ✦
          </span>
          {t.week.littleSaturday}
        </li>
      </ul>
    </section>
  )
}
