'use client'

import { useEffect, useState, useRef } from 'react'
import { DateTime } from 'luxon'
import JSConfetti from 'js-confetti'
import { getAppState, type AppState } from '@/services/timeEngine'
import { useLanguage } from '@/contexts/LanguageContext'
import { useHolidayRegionCountry } from '@/hooks/useHolidayRegionCountry'
import { useWeekendStartHour } from '@/hooks/useWeekendStartHour'
import { useNationalHolidays } from '@/hooks/useNationalHolidays'
import AppSettings from '@/components/AppSettings'
import SupportBeerWidget from '@/components/SupportBeerWidget'
import { findNextHolidayAfter } from '@/lib/holidayUtils'
import HeroTitle from '@/components/HeroTitle'
import MessageDisplay from '@/components/MessageDisplay'
import FridayCountdown from '@/components/FridayCountdown'
import Footer from '@/components/Footer'
import BeerBottlesIcon from '@/components/BeerBottlesIcon'
import BarFinder from '@/components/BarFinder'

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
            font-family: Inter, system-ui, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            transition: background 200ms ease, color 200ms ease;
          }
          body.theme-light { background: #f8fafc; color: #111827; }
          body.theme-dark { background: #111827; color: #f9fafb; }
          .wrap { text-align: center; padding: 16px; }
          .title { font-size: 1.25rem; font-weight: 700; margin-bottom: 12px; }
          .countdown { font-size: 1.65rem; font-weight: 800; line-height: 1.2; }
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
    const savedTheme = window.localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      setIsDark(true)
    } else if (savedTheme === 'light') {
      setIsDark(false)
    } else {
      setIsDark(mediaQuery.matches)
    }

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
    // Apply dark mode class
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }

    renderMiniWindowContent(state, isDark)
  }, [isDark, state])

  const handleThemeToggle = () => {
    setIsDark((prev) => {
      const next = !prev
      window.localStorage.setItem('theme', next ? 'dark' : 'light')
      return next
    })
  }

  useEffect(() => {
    isFridayMiniWindowTimeRef.current = isFridayMiniWindowTime
  }, [isFridayMiniWindowTime])

  useEffect(() => {
    const handlePointerDown = () => {
      if (!miniWindowSupported) return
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
        language,
      })
      setState(newState)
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
  }, [t, holidayByDate, holidayRegion.effectiveCountry, isDark, weekendStartHour, language])
  
  return (
    <main className="min-h-screen flex flex-col items-center dark:bg-gray-900 bg-gray-50 transition-colors duration-200">
      <div className="max-w-4xl w-full space-y-8 flex-1 flex flex-col justify-center px-8 pt-8">
        <div className="flex justify-center mb-4">
          <BeerBottlesIcon className="w-24 h-24 text-black dark:text-[#ffff00]" style={{ width: '6rem', height: '6rem' }} />
        </div>
        <HeroTitle title={state.heroTitle} />
        <div>
          <MessageDisplay message={state.message} />
          <FridayCountdown message={state.fridayMessage} />
        </div>
        <div className="mt-4 flex justify-center">
          <BarFinder />
        </div>
        {miniWindowSupported && isFridayMiniWindowTime && (
          <div className="flex justify-center">
            <button
              onClick={() => void openMiniWindow(state)}
              className="inline-flex items-center rounded-full bg-gray-200 px-5 py-2 text-sm font-semibold text-gray-900 shadow-sm transition hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
              aria-label={t.pip.showButton}
              title={t.pip.showButton}
            >
              {t.pip.showButton}
            </button>
          </div>
        )}
      </div>
      
      <div className="w-full flex items-end justify-between gap-2 mb-4 px-4">
        <SupportBeerWidget />
        <AppSettings
          t={t}
          isDark={isDark}
          onThemeToggle={handleThemeToggle}
          weekendStartHour={weekendStartHour}
          setWeekendStartHour={setWeekendStartHour}
          regionOverride={holidayRegion.regionOverride}
          setRegionOverride={holidayRegion.setRegionOverride}
        />
      </div>

      <Footer />
    </main>
  )
}
