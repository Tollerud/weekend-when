const FLAG: Record<string, string> = {
  NO: '🇳🇴',
  SE: '🇸🇪',
  DK: '🇩🇰',
  FI: '🇫🇮',
  IS: '🇮🇸',
}

function countryFlag(countryCode: string): string {
  return FLAG[countryCode.toUpperCase()] ?? '🏳️'
}

/**
 * Picks emoji(s) for Nager.Date English holiday names (`name` field).
 * Multiple holidays on one day use `" / "`-joined `nameEn`.
 */
export function holidayEmoji(nameEnJoined: string, countryCode: string): string {
  const parts = nameEnJoined
    .split(' / ')
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length === 0) return ''

  const emojis = parts.map((p) => emojiForSingleEnglishName(p, countryCode)) as string[]
  const unique = [...new Set(emojis.filter(Boolean))]
  return unique.join(' ')
}

function emojiForSingleEnglishName(name: string, countryCode: string): string {
  const n = name.toLowerCase()

  if (n.includes('christmas')) return '🎄'
  if (n.includes('boxing')) return '🎁'
  if (n.includes('easter')) return '🐣'
  if (n.includes('maundy') || n.includes('good friday')) return '✝️'
  if (n.includes('new year')) return '🎉'
  if (n.includes('labour') || n.includes('labor')) return '⚒️'
  if (n.includes('ascension')) return '⛪'
  if (n.includes('pentecost') || n.includes('whit monday') || n.includes('whit sunday')) return '🕊️'
  if (n.includes('constitution') || n.includes('national day') || n.includes('syttende')) {
    return countryFlag(countryCode)
  }
  if (n.includes('independence') || n.includes('republic day') || n.includes('liberation')) {
    return countryFlag(countryCode)
  }
  if (n.includes('midsummer') || n.includes('summer solstice')) return '☀️'
  if (n.includes('all saints') || n.includes('all souls')) return '🕯️'
  if (n.includes('epiphany')) return '⭐'
  if (n.includes('may day')) return '🌼'

  return ''
}
