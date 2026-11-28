'use client'

import { useEffect, useState, useRef } from 'react'
import { DateTime } from 'luxon'
import JSConfetti from 'js-confetti'
import { getAppState, type AppState } from '@/services/timeEngine'
import { useLanguage } from '@/contexts/LanguageContext'
import { useHolidayRegionCountry } from '@/hooks/useHolidayRegionCountry'
import { useWeekendStartHour } from '@/hooks/useWeekendStartHour'
import { useNationalHolidays } from '@/hooks/useNationalHolidays'
import { PictureInPicture2 } from 'lucide-react'
import AppSettings from '@/components/AppSettings'
import { findNextHolidayAfter } from '@/lib/holidayUtils'
import { intlLocale } from '@/lib/intlLocale'
import CountdownClock from '@/components/CountdownClock'
import WeekStrip from '@/components/WeekStrip'
import Footer from '@/components/Footer'
import BeerBottlesIcon from '@/components/BeerBottlesIcon'
import BarFinder from '@/components/BarFinder'
import { Logo } from '@/components/shared/logo'
import { Button } from '@/components/ui/button'

function getBrowserDateTime(): DateTime {
  // Try to use the browser's reported timezone; fall back to environment default
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (tz) {
      return DateTime.now().setZone(tz)
    }
  } catch {
    // Ignore and fall back to DateTime.now()
  }
  return DateTime.now()
}

/** Use UTC for initial render so server and client match (avoids hydration error #418). */
function getInitialDateTime(): DateTime {
  return DateTime.now().setZone('UTC')
}

const CONFETTI_EMOJIS = ['🍺', '🍾', '🥂', '🍹', '🍻', '🎉']

type PictureInPictureWindowLike = Window & { document: Document }

type DocumentPictureInPictureApi = {
  requestWindow(options?: { width?: number; height?: number }): Promise<PictureInPictureWindowLike>
}

function getDocumentPictureInPictureApi(): DocumentPictureInPictureApi | null {
  if (typeof window === 'undefined') return null
  const api = (window as typeof window & { documentPictureInPicture?: DocumentPictureInPictureApi })
    .documentPictureInPicture
  return api ?? null
}

function isLikelyMobileDevice(): boolean {
  if (typeof window === 'undefined') return false
  // Touch-first devices without hover (phones/tablets) — Document PiP is desktop-only.
  return window.matchMedia('(pointer: coarse) and (hover: none)').matches
}

export default function Home() {
  const { t, language } = useLanguage()
  const holidayRegion = useHolidayRegionCountry(language)
  const { weekendStartHour, setWeekendStartHour } = useWeekendStartHour()
  const holidayByDate = useNationalHolidays(holidayRegion.effectiveCountry, language)
  const [state, setState] = useState<AppState>(() => {
    // Must match server: use UTC so server and client render the same initial text
    const now = getInitialDateTime()
    return getAppState(now, t)
  })
  
  const [now, setNow] = useState<DateTime>(() => getInitialDateTime())
  const [ready, setReady] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const [miniWindowSupported, setMiniWindowSupported] = useState(false)
  const [isMiniWindowOpen, setIsMiniWindowOpen] = useState(false)
  const [isFridayMiniWindowTime, setIsFridayMiniWindowTime] = useState(false)
  const confettiTriggeredRef = useRef<string | null>(null)
  const confettiIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const jsConfettiRef = useRef<JSConfetti | null>(null)
  const miniWindowRef = useRef<PictureInPictureWindowLike | null>(null)
  const miniWindowConfettiRef = useRef<JSConfetti | null>(null)
  const isFridayMiniWindowTimeRef = useRef(false)

  function renderMiniWindowContent(appState: AppState, isDarkTheme: boolean) {
    const miniWindow = miniWindowRef.current
    if (!miniWindow || miniWindow.closed) return

    const doc = miniWindow.document
    const countdownText = appState.fridayMessage?.trim() || appState.message
    const title = appState.heroTitle

    doc.body.className = isDarkTheme ? 'theme-dark' : 'theme-light'

    const titleEl = doc.getElementById('mini-title')
    const countdownEl = doc.getElementById('mini-countdown')
    if (titleEl) titleEl.textContent = title
    if (countdownEl) countdownEl.textContent = countdownText
  }

  function triggerPartyConfetti() {
    if (!jsConfettiRef.current) {
      jsConfettiRef.current = new JSConfetti()
    }

    if (jsConfettiRef.current) {
      jsConfettiRef.current.addConfetti({
        emojis: CONFETTI_EMOJIS,
      })
    }

    if (miniWindowConfettiRef.current) {
      miniWindowConfettiRef.current.addConfetti({
        emojis: CONFETTI_EMOJIS,
      })
    }
  }

  function triggerMiniWindowConfettiOnly() {
    if (miniWindowConfettiRef.current) {
      miniWindowConfettiRef.current.addConfetti({
        emojis: CONFETTI_EMOJIS,
      })
    }
  }

  async function openMiniWindow(appState: AppState) {
    const pipApi = getDocumentPictureInPictureApi()
    if (!pipApi) return

    try {
      const miniWindow = await pipApi.requestWindow({ width: 480, height: 200 })
      miniWindowRef.current = miniWindow
      setIsMiniWindowOpen(true)

      miniWindow.document.head.innerHTML = `
        <style>
          :root { color-scheme: light dark; }
          body {
            margin: 0;
            font-family: "Hanken Grotesk", system-ui, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            transition: background 200ms ease, color 200ms ease;
          }
          /* Tollerud Theme colours (background, foreground, lime accent). */
          body.theme-light { background: #f7f7f5; color: #16171a; --accent: #5f6700; }
          body.theme-dark { background: #111214; color: #e6e6e8; --accent: #e0ed34; }
          .wrap { text-align: left; padding: 20px; width: 100%; box-sizing: border-box; }
          .title { font-size: 0.8rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--accent); margin-bottom: 10px; }
          .countdown { font-size: 1.6rem; font-weight: 600; letter-spacing: -0.02em; line-height: 1.15; }
          #mini-confetti {
            position: fixed;
            inset: 0;
            pointer-events: none;
            width: 100%;
            height: 100%;
          }
        </style>
      `

      miniWindow.document.body.innerHTML = `
        <canvas id="mini-confetti"></canvas>
        <div class="wrap">
          <div id="mini-title" class="title"></div>
          <div id="mini-countdown" class="countdown"></div>
        </div>
      `

      const miniCanvas = miniWindow.document.getElementById('mini-confetti') as HTMLCanvasElement | null
      if (miniCanvas) {
        miniWindowConfettiRef.current = new JSConfetti({ canvas: miniCanvas })
      }

      miniWindow.addEventListener('pagehide', () => {
        miniWindowRef.current = null
        miniWindowConfettiRef.current = null
        setIsMiniWindowOpen(false)
      })

      renderMiniWindowContent(appState, isDark)

      // If PiP is opened during the active Friday party hour, fire immediately
      // so it visually syncs with the main page cadence without waiting for next interval tick.
      const now = getBrowserDateTime()
      if (now.weekday === 5 && now.hour === weekendStartHour) {
        triggerMiniWindowConfettiOnly()
      }
    } catch {
      // User activation or browser policy can block PiP opening; ignore.
    }
  }
  
  useEffect(() => {
    // Initialize JSConfetti instance (only once per page)
    if (!jsConfettiRef.current) {
      jsConfettiRef.current = new JSConfetti()
    }

    setMiniWindowSupported(
      Boolean(getDocumentPictureInPictureApi()) && !isLikelyMobileDevice(),
    )

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    // Same rule as the inline script in layout.tsx: a saved choice wins, otherwise the system.
    let saved: string | null = null
    try {
      saved = window.localStorage.getItem('theme')
    } catch {
      // Storage can be blocked.
    }
    setIsDark(saved === 'dark' || (saved !== 'light' && mediaQuery.matches))
    setReady(true)

    const handleChange = (e: MediaQueryListEvent) => {
      // Only follow system changes when there is no manual override.
      const override = window.localStorage.getItem('theme')
      if (override === 'dark' || override === 'light') return
      setIsDark(e.matches)
    }
    mediaQuery.addEventListener('change', handleChange)

    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])
  
  useEffect(() => {
    // Apply dark mode class (only after reading the choice the layout script made)
    if (!ready) return
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }

    renderMiniWindowContent(state, isDark)
  }, [isDark, state, ready])

  const handleThemeChange = (dark: boolean) => {
    try {
      window.localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {
      // Storage can be blocked; the choice still applies for this visit.
    }
    setIsDark(dark)
  }

  useEffect(() => {
    isFridayMiniWindowTimeRef.current = isFridayMiniWindowTime
  }, [isFridayMiniWindowTime])

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!miniWindowSupported) return
      // Let buttons, links and dialogs do their own thing; opening the mini window would swallow the click.
      if (event.target instanceof Element && event.target.closest('button, a, input, [role="dialog"]')) return
      if (!isFridayMiniWindowTimeRef.current) return
      if (miniWindowRef.current && !miniWindowRef.current.closed) return
      void openMiniWindow(state)
    }

    window.addEventListener('pointerdown', handlePointerDown)
    return () => window.removeEventListener('pointerdown', handlePointerDown)
  }, [miniWindowSupported, state])
  
  useEffect(() => {
    // Update state every second
    const tick = () => {
      const now = getBrowserDateTime()
      const iso = now.toISODate()
      const holidayToday = iso ? holidayByDate[iso] : undefined
      const nextHoliday = iso ? findNextHolidayAfter(iso, holidayByDate) : undefined
      const newState = getAppState(now, t, {
        holidayForToday: holidayToday,
        nextHolidayAfterToday: nextHoliday,
        holidayCountryCode: holidayRegion.effectiveCountry,
        weekendStartHour,
      })
      setState(newState)
      setNow(now)
      renderMiniWindowContent(newState, isDark)
      
      // Show PiP button on Friday from 09:00 until one hour after weekend start
      const day = now.weekday // 1 = Monday, 5 = Friday
      const hour = now.hour
      const isMiniWindowTime = day === 5 && hour >= 9 && hour < weekendStartHour + 1
      setIsFridayMiniWindowTime(isMiniWindowTime)
      
      // Trigger confetti during the first hour after weekend start on Friday
      if (day === 5 && hour === weekendStartHour) {
        const fridayKey = now.toFormat('yyyy-MM-dd')
        
        // Start the repeating confetti if not already started for this Friday
        if (confettiTriggeredRef.current !== fridayKey) {
          confettiTriggeredRef.current = fridayKey
          
          // Clear any existing confetti interval
          if (confettiIntervalRef.current) {
            clearInterval(confettiIntervalRef.current)
            confettiIntervalRef.current = null
          }
          
          // Trigger confetti immediately
          triggerPartyConfetti()
          
          // Set up interval to repeat every 10 seconds
          confettiIntervalRef.current = setInterval(function() {
            const currentTime = getBrowserDateTime()
            const currentDay = currentTime.weekday
            const currentHour = currentTime.hour
            
            // Stop if it's no longer the weekend-start hour on Friday
            if (currentDay !== 5 || currentHour !== weekendStartHour) {
              if (confettiIntervalRef.current) {
                clearInterval(confettiIntervalRef.current)
                confettiIntervalRef.current = null
              }
              confettiTriggeredRef.current = null
              return
            }
            
            triggerPartyConfetti()
          }, 5000) // Every 10 seconds
        }
      } else if (day !== 5 || hour !== weekendStartHour) {
        // Reset the trigger when it's no longer the weekend-start hour on Friday
        confettiTriggeredRef.current = null
        // Clean up confetti interval if it exists
        if (confettiIntervalRef.current) {
          clearInterval(confettiIntervalRef.current)
          confettiIntervalRef.current = null
        }
      }
    }
    
    // Initial tick
    tick()
    
    // Set up interval
    const intervalId = setInterval(tick, 1000)
    
    return () => {
      clearInterval(intervalId)
      // Clean up confetti interval on unmount
      if (confettiIntervalRef.current) {
        clearInterval(confettiIntervalRef.current)
        confettiIntervalRef.current = null
      }
      miniWindowRef.current = null
      miniWindowConfettiRef.current = null
    }
  }, [t, holidayByDate, holidayRegion.effectiveCountry, isDark, weekendStartHour])
  
  const locale = intlLocale(language)
  const nowLabel = now.setLocale(locale).toFormat('cccc HH:mm')

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-10 px-4 py-6 sm:px-6 sm:py-10">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Logo size={34} />
          <span className="flex flex-col leading-none">
            <span className="text-lg leading-tight font-semibold tracking-tight">{t.site.name}</span>
            <span className="eyebrow text-muted-foreground">
              {ready ? now.setLocale(locale).toFormat('d. LLLL') : '\u00a0'}
            </span>
          </span>
        </div>
        <AppSettings
          t={t}
          isDark={isDark}
          onThemeChange={handleThemeChange}
          weekendStartHour={weekendStartHour}
          setWeekendStartHour={setWeekendStartHour}
          regionOverride={holidayRegion.regionOverride}
          setRegionOverride={holidayRegion.setRegionOverride}
        />
      </header>

      {/* Everything below depends on the visitor's clock, so it renders on the client only. */}
      {!ready ? (
        <main aria-busy className="min-h-[60dvh]" />
      ) : (
      <main className="flex flex-col gap-10 animate-in fade-in duration-500">
        <section className="flex items-start justify-between gap-4 pt-2 sm:pt-8">
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-2 text-muted-foreground">
              <span aria-hidden className="size-2 animate-pulse rounded-full bg-primary" />
              {nowLabel}
            </p>
            <h1 className="mt-3 text-[clamp(3rem,13vw,7.5rem)] leading-[0.9] font-semibold tracking-[-0.05em] text-balance">
              {state.heroTitle}
            </h1>
          </div>
          <BeerBottlesIcon className="mt-1 h-auto w-14 shrink-0 text-primary-text sm:w-32" />
        </section>

        {state.countdown ? (
          <CountdownClock countdown={state.countdown} t={t} />
        ) : (
          <p className="max-w-xl text-2xl text-foreground sm:text-3xl">{state.message}</p>
        )}

        <div className="flex flex-wrap items-center gap-3 empty:hidden">
          <BarFinder />
          {miniWindowSupported && isFridayMiniWindowTime && (
            <Button variant="outline" size="lg" className="h-11" onClick={() => void openMiniWindow(state)}>
              <PictureInPicture2 />
              {t.pip.showButton}
            </Button>
          )}
        </div>

        <WeekStrip
          now={now}
          locale={locale}
          weekendStartHour={weekendStartHour}
          holidayByDate={holidayByDate}
          caption={now.weekday >= 6 ? undefined : state.fridayMessage}
          t={t}
        />
      </main>
      )}

      <Footer />
    </div>
  )
}
