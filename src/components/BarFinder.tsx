import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import { DateTime } from 'luxon'

type GeoapifyFeature = {
  properties: {
    name?: string
    street?: string
    housenumber?: string
    address_line2?: string
    formatted?: string
    distance?: number
  }
}

type GeoapifyResponse = {
  features: GeoapifyFeature[]
}

interface Bar {
  id: string
  name: string
  address: string
  distanceMeters?: number
}

function formatAddress(props: GeoapifyFeature['properties']): string {
  if (props.address_line2) return props.address_line2
  const parts = [props.street, props.housenumber].filter(Boolean)
  if (parts.length) return parts.join(' ')
  if (props.formatted) return props.formatted
  return ''
}

function isFridayAfterThree(now: DateTime) {
  // 1 = Monday, 5 = Friday (Luxon weekday)
  return now.weekday === 5 && now.hour >= 15 && now.hour < 24
}

export default function BarFinder() {
  const { t } = useLanguage()
  const pathname = usePathname() || ''
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bars, setBars] = useState<Bar[]>([])
  const [showAll, setShowAll] = useState(false)

  const now = DateTime.local()
  const isTestingRoute = pathname.startsWith('/testing')
  const enabled = isTestingRoute || isFridayAfterThree(now)

  const handleOpen = () => {
    if (!enabled) return

    setIsOpen(true)
    setShowAll(false)

    // Only load once per open session
    if (bars.length > 0 || isLoading) return

    const apiKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY
    if (!apiKey) {
      setError(t.bars.error)
      return
    }

    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setError(t.bars.error)
      return
    }

    setIsLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords

          const url = new URL('https://api.geoapify.com/v2/places')
          url.searchParams.set('categories', 'catering.bar,catering.pub,catering.taproom,adult.nightclub')
          url.searchParams.set('filter', `circle:${longitude},${latitude},1000`)
          url.searchParams.set('bias', `proximity:${longitude},${latitude}`)
          url.searchParams.set('limit', '20')
          url.searchParams.set('apiKey', apiKey)

          const res = await fetch(url.toString())
          if (!res.ok) {
            throw new Error(`Geoapify error: ${res.status}`)
          }

          const data = (await res.json()) as GeoapifyResponse
          const features = data.features ?? []

          const mappedBars: Bar[] = features.reduce<Bar[]>((acc, feature, index) => {
            const props = feature.properties ?? {}
            const name = props.name || ''
            const address = formatAddress(props)
            const distanceMeters = typeof props.distance === 'number' ? props.distance : undefined

            if (!name && !address) {
              return acc
            }

            acc.push({
              id: `${name}-${index}`,
              name: name || address || 'Bar',
              address,
              distanceMeters,
            })

            return acc
          }, [])

          if (!mappedBars.length) {
            setError(t.bars.error)
            setBars([])
            return
          }

          setBars(mappedBars)
        } catch {
          setError(t.bars.error)
          setBars([])
        } finally {
          setIsLoading(false)
        }
      },
      () => {
        setIsLoading(false)
        setBars([])
        setError(t.bars.error)
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 0,
      }
    )
  }

  const handleClose = () => {
    setIsOpen(false)
  }

  const visibleBars = showAll ? bars : bars.slice(0, 5)

  if (!enabled) {
    return null
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-medium shadow-md transition-colors"
      >
        {t.bars.button}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {t.bars.title}
              </h2>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                aria-label={t.bars.close}
              >
                ×
              </button>
            </div>

            {isLoading && (
              <p className="text-sm text-gray-700 dark:text-gray-200">{t.bars.loading}</p>
            )}

            {!isLoading && error && (
              <p className="text-sm text-red-600 dark:text-red-400">{t.bars.error}</p>
            )}

            {!isLoading && !error && visibleBars.length > 0 && (
              <div className="mt-2 max-h-80 space-y-4 overflow-y-auto pr-1">
                {visibleBars.map((bar) => (
                  <div
                    key={bar.id}
                    className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-800"
                  >
                    <div className="font-semibold text-gray-900 dark:text-gray-100">
                      🍺 {bar.name}
                    </div>
                    {bar.address && (
                      <div className="text-gray-700 dark:text-gray-200">{bar.address}</div>
                    )}
                    {typeof bar.distanceMeters === 'number' && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {Math.round(bar.distanceMeters)} {t.bars.distanceSuffix}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!isLoading && !error && bars.length > 5 && !showAll && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="text-sm font-medium text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300"
                >
                  {t.bars.showMore}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

