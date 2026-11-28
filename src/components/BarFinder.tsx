import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import { DateTime } from 'luxon'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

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

export default function BarFinder() {
  const { t } = useLanguage()
  const pathname = usePathname() || ''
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
            setIsLoading(false)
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
            setIsLoading(false)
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
                  return
                }

                setBars(mappedBars)
                setUsingFallback(true)
                setLastFetchLocation({ latitude, longitude })
                return
              } catch {
                setError(t.bars.quotaError)
                setBars([])
                setUsingFallback(false)
                return
              }
            }

            // Other Google errors
            setError(t.bars.error)
            setBars([])
            setUsingFallback(false)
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

  const visibleBars = showAll ? bars : bars.slice(0, 5)

  if (!enabled) {
    return null
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Button size="lg" onClick={handleOpen} className="h-11 px-6 text-base">
        {t.bars.button}
        <span aria-hidden="true">🍻</span>
      </Button>
      <DialogContent closeLabel={t.bars.close} className="max-h-[85dvh] gap-0 overflow-hidden p-0 sm:max-w-md">
        <DialogHeader className="border-b p-5 pr-12">
          <p className="eyebrow text-muted-foreground">{t.weekendStart.fridayLabel}</p>
          <DialogTitle className="text-xl">{t.bars.title}</DialogTitle>
          <DialogDescription className="sr-only">{t.bars.loading}</DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto p-5">
          {isLoading && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <span aria-hidden className="size-2 animate-pulse rounded-full bg-primary" />
              {t.bars.loading}
            </p>
          )}

          {!isLoading && error && <p className="text-sm text-destructive">{t.bars.error}</p>}

          {!isLoading && usingFallback && (
            <p className="rounded-md border border-warning/40 bg-warning/10 p-3 text-xs text-foreground">
              {t.bars.fallbackWarning}
            </p>
          )}

          {!isLoading && !error && visibleBars.length > 0 && (
            <ol className="flex flex-col divide-y rounded-lg border bg-card">
              {visibleBars.map((bar, index) => {
                const searchQuery = `${bar.name} ${bar.address}`.trim()
                const mapsUrl = searchQuery
                  ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`
                  : undefined

                return (
                  <li key={bar.id} className="flex items-center gap-3 p-3">
                    <span aria-hidden className="w-5 shrink-0 text-center font-mono text-xs text-muted-foreground tabular-nums">
                      {index + 1}
                    </span>
                    <span aria-hidden className="text-xl">
                      {bar.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{bar.name}</div>
                      {bar.address && <div className="truncate text-sm text-muted-foreground">{bar.address}</div>}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      {typeof bar.distanceMeters === 'number' && (
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          {Math.round(bar.distanceMeters)} m
                        </span>
                      )}
                      {mapsUrl && (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-medium whitespace-nowrap text-primary-text underline-offset-4 hover:underline"
                        >
                          {t.bars.takeMeThere} ↗
                        </a>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          )}

          {!isLoading && !error && bars.length > 5 && !showAll && (
            <Button variant="outline" onClick={() => setShowAll(true)} className="self-center">
              {t.bars.showMore}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
