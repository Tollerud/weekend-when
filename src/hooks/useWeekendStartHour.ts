'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  DEFAULT_WEEKEND_START_HOUR,
  readWeekendStartHourFromStorage,
  type WeekendStartHour,
  writeWeekendStartHourToStorage,
} from '@/lib/weekendStartHour'

export function useWeekendStartHour() {
  const [weekendStartHour, setWeekendStartHourState] = useState<WeekendStartHour>(
    DEFAULT_WEEKEND_START_HOUR,
  )

  useEffect(() => {
    setWeekendStartHourState(readWeekendStartHourFromStorage())
  }, [])

  const setWeekendStartHour = useCallback((hour: WeekendStartHour) => {
    setWeekendStartHourState(hour)
    writeWeekendStartHourToStorage(hour)
  }, [])

  return { weekendStartHour, setWeekendStartHour }
}
