export type AppLanguage = 'no' | 'en' | 'is' | 'sv' | 'da' | 'fi'

/** ISO-3166 alpha-2 country codes for [Nager.Date](https://date.nager.at/) public holidays. */
export function languageToCountryCode(lang: AppLanguage): string {
  switch (lang) {
    case 'no':
    case 'en':
      return 'NO'
    case 'sv':
      return 'SE'
    case 'da':
      return 'DK'
    case 'fi':
      return 'FI'
    case 'is':
      return 'IS'
    default:
      return 'NO'
  }
}
