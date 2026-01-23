'use client'

import { useEffect, useState } from 'react'
import { DateTime } from 'luxon'
import { getAppState, type AppState } from '@/services/timeEngine'
import HeroTitle from '@/components/HeroTitle'
import MessageDisplay from '@/components/MessageDisplay'
import FridayCountdown from '@/components/FridayCountdown'
import Footer from '@/components/Footer'

export default function Home() {
  const [state, setState] = useState<AppState>(() => {
    // Initialize with current Oslo time
    const now = DateTime.now().setZone('Europe/Oslo')
    return getAppState(now)
  })
  
  const [isDark, setIsDark] = useState(false)
  
  useEffect(() => {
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
  
  useEffect(() => {
    // Update state every second
    const tick = () => {
      const now = DateTime.now().setZone('Europe/Oslo')
      const newState = getAppState(now)
      setState(newState)
    }
    
    // Initial tick
    tick()
    
    // Set up interval
    const intervalId = setInterval(tick, 1000)
    
    return () => clearInterval(intervalId)
  }, [])
  
  return (
    <main className="min-h-screen flex flex-col items-center p-8 dark:bg-gray-900 bg-gray-50 transition-colors duration-200">
      <div className="max-w-4xl w-full space-y-8 flex-1 flex flex-col justify-center">
        <HeroTitle title={state.heroTitle} />
        <MessageDisplay message={state.message} />
        <FridayCountdown message={state.fridayMessage} />
      </div>
      
      <Footer />
      
      <button
        onClick={() => setIsDark(!isDark)}
        className="fixed bottom-8 right-8 p-3 rounded-full dark:bg-gray-800 bg-gray-200 dark:text-white text-gray-900 hover:opacity-80 transition-opacity z-10"
        aria-label="Toggle dark mode"
      >
        {isDark ? '☀️' : '🌙'}
      </button>
    </main>
  )
}
