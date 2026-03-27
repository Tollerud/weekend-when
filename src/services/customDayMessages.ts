import type { Translations } from '../types/translations'

/**
 * Calendar-specific copy overrides. Dates are ISO strings `YYYY-MM-DD` in the same
 * timezone as `DateTime` passed into `getAppState` (typically the user’s local zone).
 *
 * How to add a new special day:
 * 1. Add the translated string under `message.<yourKey>` in every file in `src/locales/`.
 * 2. Add a row below with that date and key.
 *
 * `fridayCountdownSuffix` applies on Friday between 06:00 and 15:59, and replaces the
 * default `countdownToHelg` suffix after the countdown.
 */
export const fridayCountdownSuffixByDate: Record<string, keyof Translations['message']> = {
  '2026-03-27': 'countdownToEaster',
}

export function getFridayCountdownSuffixKey(isoDate: string | null): keyof Translations['message'] | undefined {
  if (!isoDate) return undefined
  return fridayCountdownSuffixByDate[isoDate]
}

/**
 * Resolves a `message` key to a string, falling back to the usual Friday suffix.
 */
export function resolveMessageSuffix(
  message: Translations['message'],
  key: keyof Translations['message'] | undefined,
  fallback: keyof Translations['message'] = 'countdownToHelg',
): string {
  if (!key) return message[fallback]
  const row = message as Record<string, string>
  return row[key as string] ?? message[fallback]
}
