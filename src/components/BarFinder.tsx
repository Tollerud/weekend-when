import { useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import { DateTime } from 'luxon'
import FlaskLoading from '@/components/FlaskLoading'

type GooglePlace = {
  displayName?: {
    text?: string
  }
  formattedAddress?: string
  location?: {
    latitude?: number
    longitude?: number
  }
  primaryType?: string
  types?: string[]
  currentOpeningHours?: {
    openNow?: boolean
  }
  regularOpeningHours?: {
    openNow?: boolean
  }
}

type GooglePlacesResponse = {
  places?: GooglePlace[]
}

type LocationSnapshot = {
  latitude: number
  longitude: number
}

interface Bar {
  id: string
  name: string
  address: string
  distanceMeters?: number
  latitude?: number
  longitude?: number
  emoji: string
}

function formatAddress(place: GooglePlace): string {
  return place.formattedAddress || ''
}

function getEmojiForPlace(place: GooglePlace): string {
  const primary = place.primaryType || ''
  const types = place.types ?? []
  const allTypes = [primary, ...types].filter(Boolean)

  if (allTypes.some((t) => t === 'wine_bar')) return '🍷'
  if (allTypes.some((t) => t === 'night_club')) return '💃'
  if (allTypes.some((t) => t === 'karaoke')) return '🎤'
  if (allTypes.some((t) => t === 'bar' || t === 'pub')) return '🍺'

  return '🍹'
}

function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3 // meters
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const φ1 = toRad(lat1)
  const φ2 = toRad(lat2)
  const Δφ = toRad(lat2 - lat1)
  const Δλ = toRad(lon2 - lon1)

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function isFridayAfterThree(now: DateTime) {
  // 1 = Monday, 5 = Friday (Luxon weekday)
  return now.weekday === 5 && now.hour >= 12 && now.hour < 24
}

const LOCATION_REFRESH_DISTANCE_METERS = 250
const MIN_LOADING_MS_FOR_TESTING = 3000

export default function BarFinder() {
  const { t } = useLanguage()
  const pathname = usePathname() || ''
  const loadingStartRef = useRef<number | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bars, setBars] = useState<Bar[]>([])
  const [showAll, setShowAll] = useState(false)
  const [usingFallback, setUsingFallback] = useState(false)
  const [lastFetchLocation, setLastFetchLocation] = useState<LocationSnapshot | null>(null)

  const now = DateTime.local()
  const isTestingRoute = pathname.startsWith('/testing')
  const enabled = isTestingRoute || isFridayAfterThree(now)

  const endLoading = () => {
    if (!isTestingRoute) {
      setIsLoading(false)
      return
    }
    const start = loadingStartRef.current ?? 0
    const elapsed = Date.now() - start
    const delay = Math.max(0, MIN_LOADING_MS_FOR_TESTING - elapsed)
    if (delay > 0) {
      setTimeout(() => setIsLoading(false), delay)
    } else {
      setIsLoading(false)
    }
  }

  const handleOpen = () => {
    if (!enabled) return

    setIsOpen(true)
    setShowAll(false)

    if (isLoading) return

    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('[BarFinder] Geolocation API is not available in this environment.')
      }
      setError(t.bars.error)
      return
    }

    setIsLoading(true)
    loadingStartRef.current = Date.now()
    setError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords

          const canReuseBars =
            bars.length > 0 &&
            lastFetchLocation &&
            haversineDistanceMeters(
              lastFetchLocation.latitude,
              lastFetchLocation.longitude,
              latitude,
              longitude
            ) < LOCATION_REFRESH_DISTANCE_METERS

          if (canReuseBars) {
            endLoading()
            return
          }

          const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY
          if (!apiKey) {
            if (process.env.NODE_ENV === 'development') {
              // eslint-disable-next-line no-console
              console.error(
                '[BarFinder] NEXT_PUBLIC_GOOGLE_PLACES_API_KEY is not set. Unable to call Google Places API.'
              )
            }
            setError(t.bars.error)
            endLoading()
            return
          }

          const body = {
            includedTypes: ['bar', 'pub', 'wine_bar', 'night_club', 'karaoke', 'bowling_alley'],
            maxResultCount: 20,
            openNow: true,
            locationRestriction: {
              circle: {
                center: {
                  latitude,
                  longitude,
                },
                radius: 1000,
              },
            },
          }
          
          if (process.env.NODE_ENV === 'development') {
            // Basic debug info without logging the full API key
            // eslint-disable-next-line no-console
            console.log('[BarFinder] Google Places request body:', body)
            // eslint-disable-next-line no-console
            console.log(
              '[BarFinder] Google Places API key present:',
              Boolean(apiKey)
            )
          }

          const res = await fetch('https://places.googleapis.com/v1/places:searchNearby', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': apiKey,
              'X-Goog-FieldMask':
                'places.displayName,places.formattedAddress,places.location,places.primaryType,places.types,places.currentOpeningHours',
            },
            body: JSON.stringify(body),
          })
          if (!res.ok) {
            // Handle Google quota errors (429) with optional fallback
            if (res.status === 429) {
              const geoApiKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY
              if (!geoApiKey) {
                setError(t.bars.quotaError)
                setBars([])
                setUsingFallback(false)
                endLoading()
                return
              }

              try {
                const geoUrl = new URL('https://api.geoapify.com/v2/places')
                geoUrl.searchParams.set(
                  'categories',
                  'catering.bar,catering.pub,catering.taproom,adult.nightclub,production.brewery,entertainment.bowling_alley'
                )
                geoUrl.searchParams.set('filter', `circle:${longitude},${latitude},1000`)
                geoUrl.searchParams.set('bias', `proximity:${longitude},${latitude}`)
                geoUrl.searchParams.set('limit', '20')
                geoUrl.searchParams.set('apiKey', geoApiKey)

                const geoRes = await fetch(geoUrl.toString())
                if (!geoRes.ok) {
                  throw new Error(`Geoapify error: ${geoRes.status}`)
                }

                const geoData = (await geoRes.json()) as {
                  features?: {
                    properties?: {
                      name?: string
                      street?: string
                      housenumber?: string
                      address_line2?: string
                      formatted?: string
                      distance?: number
                    }
                  }[]
                }

                const features = geoData.features ?? []
                const mappedBars: Bar[] = features.reduce<Bar[]>((acc, feature, index) => {
                  const props = feature.properties ?? {}
                  const name = props.name?.trim() || ''
                  const addressParts = [props.street, props.housenumber].filter(Boolean)
                  const addressFromParts = addressParts.join(' ')
                  const address =
                    props.address_line2 ||
                    addressFromParts ||
                    props.formatted?.trim() ||
                    ''

                  if (!name && !address) {
                    return acc
                  }

                  const distanceMeters =
                    typeof props.distance === 'number' ? props.distance : undefined

                  acc.push({
                    id: `${name || address || 'Bar'}-geo-${index}`,
                    name: name || address || 'Bar',
                    address,
                    distanceMeters,
                    emoji: '🍺',
                  })

                  return acc
                }, [])

                mappedBars.sort((a, b) => {
                  if (
                    typeof a.distanceMeters !== 'number' &&
                    typeof b.distanceMeters !== 'number'
                  ) {
                    return 0
                  }
                  if (typeof a.distanceMeters !== 'number') return 1
                  if (typeof b.distanceMeters !== 'number') return -1
                  return a.distanceMeters - b.distanceMeters
                })

                if (!mappedBars.length) {
                  setError(t.bars.quotaError)
                  setBars([])
                  setUsingFallback(true)
                  endLoading()
                  return
                }

                setBars(mappedBars)
                setUsingFallback(true)
                setLastFetchLocation({ latitude, longitude })
                endLoading()
                return
              } catch {
                setError(t.bars.quotaError)
                setBars([])
                setUsingFallback(false)
                endLoading()
                return
              }
            }

            // Other Google errors
            setError(t.bars.error)
            setBars([])
            setUsingFallback(false)
            endLoading()
            return
          }

          const data = (await res.json()) as GooglePlacesResponse
          const places = (data.places ?? []).filter((place) => {
            const openNow =
              place.currentOpeningHours?.openNow === true ||
              place.regularOpeningHours?.openNow === true
            return openNow
          })

          const mappedBars: Bar[] = places.reduce<Bar[]>((acc, place, index) => {
            const name = place.displayName?.text?.trim() || ''
            const address = formatAddress(place).trim()
            const emoji = getEmojiForPlace(place)

            if (!name && !address) {
              return acc
            }

            let distanceMeters: number | undefined
            const placeLat = place.location?.latitude
            const placeLng = place.location?.longitude
            if (typeof placeLat === 'number' && typeof placeLng === 'number') {
              distanceMeters = haversineDistanceMeters(latitude, longitude, placeLat, placeLng)
            }

            acc.push({
              id: `${name || address || 'Bar'}-${index}`,
              name: name || address || 'Bar',
              address,
              distanceMeters,
              latitude: typeof placeLat === 'number' ? placeLat : undefined,
              longitude: typeof placeLng === 'number' ? placeLng : undefined,
              emoji,
            })

            return acc
          }, [])

          mappedBars.sort((a, b) => {
            if (typeof a.distanceMeters !== 'number' && typeof b.distanceMeters !== 'number') {
              return 0
            }
            if (typeof a.distanceMeters !== 'number') return 1
            if (typeof b.distanceMeters !== 'number') return -1
            return a.distanceMeters - b.distanceMeters
          })

          if (!mappedBars.length) {
            setError(t.bars.error)
            setBars([])
            setUsingFallback(false)
            endLoading()
            return
          }

          setBars(mappedBars)
          setUsingFallback(false)
          setLastFetchLocation({ latitude, longitude })
        } catch {
          setError(t.bars.error)
          setBars([])
          setUsingFallback(false)
        } finally {
          endLoading()
        }
      },
      () => {
        endLoading()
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
      <div className="flex min-h-[5rem] items-center justify-center">
        <button
          type="button"
          onClick={handleOpen}
          className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-7 py-3 text-base font-semibold text-white shadow-md transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        >
          <span>{t.bars.button}</span>
          <span aria-hidden="true">🍻</span>
        </button>
      </div>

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
              <div className="flex flex-col items-center gap-3 py-4">
                <FlaskLoading size={100} />
                <p className="text-sm text-gray-700 dark:text-gray-200">
                  {t.bars.loading}
                </p>
              </div>
            )}

            {!isLoading && error && (
              <p className="text-sm text-red-600 dark:text-red-400">{t.bars.error}</p>
            )}

            {!isLoading && usingFallback && (
              <div className="mb-3 rounded-md bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-900/20 dark:text-amber-200">
                {t.bars.fallbackWarning}
              </div>
            )}

            {!isLoading && !error && visibleBars.length > 0 && (
              <div className="mt-2 max-h-80 space-y-4 overflow-y-auto pr-1">
                {visibleBars.map((bar) => {
                  const searchQuery = `${bar.name} ${bar.address}`.trim()
                  const mapsUrl = searchQuery
                    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        searchQuery
                      )}`
                    : undefined

                return (
                  <div
                    key={bar.id}
                    className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-800"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-gray-100">
                          {bar.emoji} {bar.name}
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
                      {mapsUrl && (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-2 whitespace-nowrap text-xs font-semibold text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300"
                        >
                          {t.bars.takeMeThere}
                        </a>
                      )}
                    </div>
                  </div>
                )})}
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

