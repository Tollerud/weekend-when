import { NextResponse } from 'next/server'

/**
 * Public holidays from [Nager.Date](https://date.nager.at/) — open API, no key required.
 * Endpoint: `GET /api/v3/PublicHolidays/{year}/{countryCode}`
 *
 * Responses are cached for 30 days (holiday lists for a year are static).
 */

const ALLOWED_COUNTRIES = new Set(['NO', 'SE', 'DK', 'FI', 'IS'])

const REVALIDATE_SECONDS = 60 * 60 * 24 * 30

const NAGER_BASE = 'https://date.nager.at/api/v3'

interface NagerHoliday {
  date: string
  localName: string
  name: string
  types?: string[]
}

function isPublicHoliday(h: NagerHoliday): boolean {
  if (!h.types?.length) return true
  return h.types.includes('Public')
}

function displayName(h: NagerHoliday, useEnglish: boolean): string {
  if (useEnglish) return h.name?.trim() || h.localName
  return h.localName?.trim() || h.name
}

function buildHolidayByDate(
  holidays: NagerHoliday[],
  useEnglish: boolean,
): Record<string, { label: string; nameEn: string }> {
  const byDate: Record<string, NagerHoliday[]> = {}
  for (const h of holidays) {
    if (!isPublicHoliday(h)) continue
    const iso = h.date
    if (!iso) continue
    if (!byDate[iso]) byDate[iso] = []
    byDate[iso].push(h)
  }
  const out: Record<string, { label: string; nameEn: string }> = {}
  for (const [iso, list] of Object.entries(byDate)) {
    const labels = list.map((h) => displayName(h, useEnglish))
    const nameEns = list.map((h) => h.name.trim())
    out[iso] = {
      label: labels.join(' / '),
      nameEn: nameEns.join(' / '),
    }
  }
  return out
}

async function fetchPublicHolidays(
  country: string,
  year: number,
  useEnglish: boolean,
): Promise<Record<string, { label: string; nameEn: string }>> {
  const url = `${NAGER_BASE}/PublicHolidays/${year}/${country}`

  const res = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS },
  })

  if (!res.ok) {
    return {}
  }

  const data = (await res.json()) as NagerHoliday[]
  if (!Array.isArray(data)) {
    return {}
  }

  return buildHolidayByDate(data, useEnglish)
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const countryRaw = (searchParams.get('country') ?? 'NO').toUpperCase()
  const country = ALLOWED_COUNTRIES.has(countryRaw) ? countryRaw : 'NO'

  const locale = searchParams.get('locale') ?? 'local'
  const useEnglish = locale === 'en'

  const yearParam = searchParams.get('year')
  const parsed = yearParam ? Number.parseInt(yearParam, 10) : NaN
  const year =
    Number.isFinite(parsed) && parsed >= 2000 && parsed <= 2100
      ? parsed
      : new Date().getUTCFullYear()

  const [thisYear, nextYear] = await Promise.all([
    fetchPublicHolidays(country, year, useEnglish),
    fetchPublicHolidays(country, year + 1, useEnglish),
  ])
  const byDate: Record<string, { label: string; nameEn: string }> = { ...thisYear, ...nextYear }

  return NextResponse.json({ byDate, country, year, locale: useEnglish ? 'en' : 'local' })
}
