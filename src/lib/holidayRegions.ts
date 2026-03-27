export const HOLIDAY_COUNTRY_CODES = ['NO', 'SE', 'DK', 'FI', 'IS'] as const

export type HolidayCountryCode = (typeof HOLIDAY_COUNTRY_CODES)[number]

export const HOLIDAY_COUNTRY_OPTIONS: { code: HolidayCountryCode; flag: string }[] = [
  { code: 'NO', flag: '🇳🇴' },
  { code: 'SE', flag: '🇸🇪' },
  { code: 'DK', flag: '🇩🇰' },
  { code: 'FI', flag: '🇫🇮' },
  { code: 'IS', flag: '🇮🇸' },
]
