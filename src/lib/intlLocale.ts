import type { AppLanguage } from '@/lib/languageCountry'

/** BCP 47 locale for Intl formatting in each UI language. */
export function intlLocale(language: AppLanguage): string {
  switch (language) {
    case 'no':
      return 'nb-NO'
    case 'sv':
      return 'sv-SE'
    case 'da':
      return 'da-DK'
    case 'fi':
      return 'fi-FI'
    case 'is':
      return 'is-IS'
    default:
      return 'en-GB'
  }
}
