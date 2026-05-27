'use client'

import { useEffect, useState, useRef } from 'react'
import { DateTime } from 'luxon'
import JSConfetti from 'js-confetti'
import { getAppState, type AppState } from '@/services/timeEngine'
import { useLanguage } from '@/contexts/LanguageContext'
import { useHolidayRegionCountry } from '@/hooks/useHolidayRegionCountry'
import { useNationalHolidays } from '@/hooks/useNationalHolidays'
import { findNextHolidayAfter } from '@/lib/holidayUtils'
import HolidayRegionToggle from '@/components/HolidayRegionToggle'
import HeroTitle from '@/components/HeroTitle'
import MessageDisplay from '@/components/MessageDisplay'
import FridayCountdown from '@/components/FridayCountdown'
import BeerBottlesIcon from '@/components/BeerBottlesIcon'
import BarFinder from '@/components/BarFinder'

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

export default function TestingPage() {
  const { t, language } = useLanguage()
  const holidayRegion = useHolidayRegionCountry(language)
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = DateTime.now().setZone('Europe/Oslo')
    return now.toFormat('yyyy-MM-dd')
  })
  
  const [selectedTime, setSelectedTime] = useState(() => {
    const now = DateTime.now().setZone('Europe/Oslo')
    return now.toFormat('HH:mm')
  })

  const selectedYear = Number.parseInt(selectedDate.slice(0, 4), 10)
  const holidayByDate = useNationalHolidays(
    holidayRegion.effectiveCountry,
    language,
    Number.isFinite(selectedYear) ? selectedYear : undefined,
  )

  const [state, setState] = useState<AppState>(() => {
    const now = DateTime.now().setZone('Europe/Oslo')
    return getAppState(now, t)
  })
  
  const [isDark, setIsDark] = useState(false)
  const [miniWindowSupported, setMiniWindowSupported] = useState(false)
  const [isMiniWindowOpen, setIsMiniWindowOpen] = useState(false)
  const [autoOpenArmed, setAutoOpenArmed] = useState(false)
  const [pipStatus, setPipStatus] = useState<string>('')
  const jsConfettiRef = useRef<JSConfetti | null>(null)
  const miniWindowRef = useRef<PictureInPictureWindowLike | null>(null)
  const miniWindowConfettiRef = useRef<JSConfetti | null>(null)

  const buildStateForDateTime = (dateTime: DateTime): AppState => {
    const iso = dateTime.toISODate()
    const holidayToday = iso ? holidayByDate[iso] : undefined
    const nextHoliday = iso ? findNextHolidayAfter(iso, holidayByDate) : undefined
    return getAppState(dateTime, t, {
      holidayForToday: holidayToday,
      nextHolidayAfterToday: nextHoliday,
      holidayCountryCode: holidayRegion.effectiveCountry,
    })
  }

  const applySimulationDateTime = (dateTime: DateTime): AppState => {
    setSelectedDate(dateTime.toFormat('yyyy-MM-dd'))
    setSelectedTime(dateTime.toFormat('HH:mm'))
    const nextState = buildStateForDateTime(dateTime)
    setState(nextState)
    return nextState
  }

  const getUpcomingFridayAtHour = (hour: number, minute: number = 0): DateTime => {
    const now = DateTime.now().setZone('Europe/Oslo')
    const daysUntilFriday = (5 - now.weekday + 7) % 7
    const friday = now.plus({ days: daysUntilFriday }).startOf('day')
    return friday.set({ hour, minute, second: 0, millisecond: 0 })
  }
  
  useEffect(() => {
    // Initialize JSConfetti instance (only once per page)
    if (!jsConfettiRef.current) {
      jsConfettiRef.current = new JSConfetti()
    }
    setMiniWindowSupported(Boolean(getDocumentPictureInPictureApi()))
    
    // Check system preference on mount
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    setIsDark(prefersDark)
    
    // Listen for changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e: MediaQueryListEvent) => setIsDark(e.matches)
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
  }, [isDark])

  const renderMiniWindowContent = (appState: AppState) => {
    const miniWindow = miniWindowRef.current
    if (!miniWindow || miniWindow.closed) return

    const doc = miniWindow.document
    doc.body.className = isDark ? 'theme-dark' : 'theme-light'
    const titleEl = doc.getElementById('mini-title')
    const countdownEl = doc.getElementById('mini-countdown')
    if (titleEl) titleEl.textContent = appState.heroTitle
    if (countdownEl) countdownEl.textContent = appState.fridayMessage?.trim() || appState.message
  }

  const openMiniWindow = async (appState?: AppState): Promise<boolean> => {
    const pipApi = getDocumentPictureInPictureApi()
    if (!pipApi) return false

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
          }
          body.theme-light { background: #f8fafc; color: #111827; }
          body.theme-dark { background: #111827; color: #f9fafb; }
          .wrap { text-align: center; padding: 16px; }
          .title { font-size: 1.25rem; font-weight: 700; margin-bottom: 12px; }
          .countdown { font-size: 1.65rem; font-weight: 800; line-height: 1.2; }
          #mini-confetti { position: fixed; inset: 0; pointer-events: none; width: 100%; height: 100%; }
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

      renderMiniWindowContent(appState ?? state)
      setPipStatus('Mini window opened.')
      return true
    } catch {
      // Browser may reject opening without user activation.
      setPipStatus('Browser blocked PiP open (needs a fresh user click).')
      return false
    }
  }

  const triggerTestConfetti = () => {
    if (!jsConfettiRef.current) {
      jsConfettiRef.current = new JSConfetti()
    }
    jsConfettiRef.current?.addConfetti({ emojis: CONFETTI_EMOJIS })
    miniWindowConfettiRef.current?.addConfetti({ emojis: CONFETTI_EMOJIS })
  }

  const simulateFriday1500Now = async () => {
    const friday1500 = getUpcomingFridayAtHour(15, 0)
    const nextState = applySimulationDateTime(friday1500)
    await openMiniWindow(nextState)
    renderMiniWindowContent(nextState)
  }

  const moveTo1600AndFireConfetti = () => {
    const selected = DateTime.fromFormat(
      `${selectedDate} ${selectedTime}`,
      'yyyy-MM-dd HH:mm',
      { zone: 'Europe/Oslo' }
    )
    const baseFriday = selected.isValid ? selected : getUpcomingFridayAtHour(15, 0)
    const friday1600 = baseFriday.set({ hour: 16, minute: 0, second: 0, millisecond: 0 })
    const nextState = applySimulationDateTime(friday1600)
    renderMiniWindowContent(nextState)
    triggerTestConfetti()
  }
  
  useEffect(() => {
    // Update state when date or time changes
    const updateState = () => {
      const dateTime = DateTime.fromFormat(
        `${selectedDate} ${selectedTime}`,
        'yyyy-MM-dd HH:mm',
        { zone: 'Europe/Oslo' }
      )
      
      if (dateTime.isValid) {
        const iso = dateTime.toISODate()
        const holidayToday = iso ? holidayByDate[iso] : undefined
        const nextHoliday = iso ? findNextHolidayAfter(iso, holidayByDate) : undefined
        const newState = getAppState(dateTime, t, {
          holidayForToday: holidayToday,
          nextHolidayAfterToday: nextHoliday,
          holidayCountryCode: holidayRegion.effectiveCountry,
        })
        setState(newState)
        renderMiniWindowContent(newState)
      }
    }
    
    updateState()
  }, [selectedDate, selectedTime, t, holidayByDate, holidayRegion.effectiveCountry, isDark])

  useEffect(() => {
    if (!miniWindowSupported) return

    const ensureMiniWindowOpenOnSwitch = () => {
      if (!autoOpenArmed) return
      if (miniWindowRef.current && !miniWindowRef.current.closed) {
        setPipStatus('Mini window already open.')
        setAutoOpenArmed(false)
        return
      }
      void openMiniWindow(state).then((opened) => {
        if (opened) {
          setAutoOpenArmed(false)
        } else {
          setPipStatus('Still armed: switch again after a user click.')
        }
      })
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        ensureMiniWindowOpenOnSwitch()
      }
    }

    const handleWindowBlur = () => {
      ensureMiniWindowOpenOnSwitch()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleWindowBlur)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('blur', handleWindowBlur)
    }
  }, [miniWindowSupported, autoOpenArmed, state])
  
  return (
    <main className="min-h-screen flex flex-col items-center dark:bg-gray-900 bg-gray-50 transition-colors duration-200">
      <div className="max-w-4xl w-full space-y-8 flex-1 flex flex-col justify-center px-8 pt-8">
        {/* Testing Controls */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
          <h2 className="text-xl font-bold mb-4 dark:text-white text-gray-900">Testing Controls</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="date-picker" className="block text-sm font-medium mb-2 dark:text-gray-300 text-gray-700">
                Date
              </label>
              <input
                id="date-picker"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="time-picker" className="block text-sm font-medium mb-2 dark:text-gray-300 text-gray-700">
                Time (Europe/Oslo)
              </label>
              <input
                id="time-picker"
                type="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="mt-4 text-sm dark:text-gray-400 text-gray-600">
            <p>Current test time: {DateTime.fromFormat(`${selectedDate} ${selectedTime}`, 'yyyy-MM-dd HH:mm', { zone: 'Europe/Oslo' }).toFormat('EEEE, MMMM d, yyyy HH:mm')} (Europe/Oslo)</p>
          </div>
          <div className="mt-6">
            <div className="flex flex-wrap gap-3 mb-3">
              <button
                type="button"
                onClick={() => void simulateFriday1500Now()}
                className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
              >
                Simulate Friday 15:00 now
              </button>
              <button
                type="button"
                onClick={moveTo1600AndFireConfetti}
                className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-amber-600 text-white text-sm font-medium hover:bg-amber-700"
              >
                Move to 16:00 + fire confetti
              </button>
            </div>
            <div className="flex flex-wrap gap-3 mb-3">
              <button
                type="button"
                onClick={() => {
                  setAutoOpenArmed(true)
                  setPipStatus('Armed and opening PiP now. Switch window to continue testing.')
                  void openMiniWindow(state)
                }}
                disabled={!miniWindowSupported}
                className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-fuchsia-600 text-white text-sm font-medium hover:bg-fuchsia-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {autoOpenArmed ? 'Auto-open armed' : 'Arm auto-open on next switch'}
              </button>
              <button
                type="button"
                onClick={() => void openMiniWindow()}
                disabled={!miniWindowSupported}
                className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isMiniWindowOpen ? 'Re-open mini window' : 'Open mini window now'}
              </button>
              <button
                type="button"
                onClick={() => renderMiniWindowContent(state)}
                disabled={!isMiniWindowOpen}
                className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-slate-600 text-white text-sm font-medium hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Push current test state to mini window
              </button>
            </div>
            <button
              type="button"
              onClick={triggerTestConfetti}
              className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
            >
              Test confetti (main + mini window)
            </button>
            <p className="mt-3 text-xs dark:text-gray-400 text-gray-600">
              Tip: set Friday 12:00-16:59 in the controls, open mini window, then use confetti test to simulate 16:00 behavior.
            </p>
            <p className="mt-1 text-xs dark:text-gray-400 text-gray-600">
              Note: browser security requires a recent user gesture for PiP; auto-open on switch is best-effort.
            </p>
            {pipStatus && (
              <p className="mt-2 text-xs dark:text-emerald-300 text-emerald-700">{pipStatus}</p>
            )}
          </div>
        </div>
        
        {/* App Content */}
        <div className="flex justify-center mb-4">
          <BeerBottlesIcon className="w-24 h-24 text-black dark:text-[#ffff00]" style={{ width: '6rem', height: '6rem' }} />
        </div>
        <HeroTitle title={state.heroTitle} />
        <MessageDisplay message={state.message} />
        <FridayCountdown message={state.fridayMessage} />
        <div className="mt-4 flex justify-center">
          <BarFinder />
        </div>
      </div>
      
      <div className="w-full flex justify-end gap-2 mb-4 px-8">
        <HolidayRegionToggle
          language={language}
          t={t}
          regionOverride={holidayRegion.regionOverride}
          setRegionOverride={holidayRegion.setRegionOverride}
        />
        <button
          onClick={() => setIsDark(!isDark)}
          className="p-3 rounded-full dark:bg-gray-800 bg-gray-200 dark:text-white text-gray-900 hover:opacity-80 transition-opacity"
          aria-label="Toggle dark mode"
        >
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>
    </main>
  )
}
