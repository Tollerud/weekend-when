import { DateTime } from 'luxon'
import { translations } from '../../locales/no'
import { getAppState } from '../timeEngine'

describe('timeEngine', () => {
  // Helper to create Oslo time
  const osloTime = (year: number, month: number, day: number, hour: number, minute: number = 0) => {
    return DateTime.fromObject(
      { year, month, day, hour, minute },
      { zone: 'Europe/Oslo' }
    )
  }

  const t = translations
  
  describe('Hero Title', () => {
    it('should return default "Hold ut!" for Monday morning', () => {
      const now = osloTime(2024, 1, 15, 10) // Monday
      const state = getAppState(now, t)
      expect(state.heroTitle).toBe('Hold ut!')
    })
    
    it('should return "Veldig nære!" on Thursday 06:00-15:59', () => {
      const now = osloTime(2024, 1, 18, 10) // Thursday 10:00
      const state = getAppState(now, t)
      expect(state.heroTitle).toBe('Veldig nære!')
    })
    
    it('should return "Veldig nære!" on Thursday 15:59', () => {
      const now = osloTime(2024, 1, 18, 15, 59) // Thursday 15:59
      const state = getAppState(now, t)
      expect(state.heroTitle).toBe('Veldig nære!')
    })
    
    it('should return "Ikke lenge igjen nå 😳" on Friday 06:00-14:59', () => {
      const now = osloTime(2024, 1, 19, 10) // Friday 10:00
      const state = getAppState(now, t)
      expect(state.heroTitle).toBe('Ikke lenge igjen nå 😳')
    })
    
    it('should return "Ei litta før-øl nå? 🤫" on Friday 15:00-15:59', () => {
      const now = osloTime(2024, 1, 19, 15) // Friday 15:00
      const state = getAppState(now, t)
      expect(state.heroTitle).toBe('Ei litta før-øl nå? 🤫')
    })
    
    it('should return "Ei litta før-øl nå? 🤫" on Friday 15:59', () => {
      const now = osloTime(2024, 1, 19, 15, 59) // Friday 15:59
      const state = getAppState(now, t)
      expect(state.heroTitle).toBe('Ei litta før-øl nå? 🤫')
    })
    
    it('should return "Det er helg! 🍻" on Friday 16:00+', () => {
      const now = osloTime(2024, 1, 19, 16) // Friday 16:00
      const state = getAppState(now, t)
      expect(state.heroTitle).toBe('Det er helg! 🍻')
    })
    
    it('should return "Hva gjør du her?" on Saturday', () => {
      const now = osloTime(2024, 1, 20, 12) // Saturday
      const state = getAppState(now, t)
      expect(state.heroTitle).toBe('Hva gjør du her?')
    })
    
    it('should return "Gruer du deg?" on Sunday', () => {
      const now = osloTime(2024, 1, 21, 12) // Sunday
      const state = getAppState(now, t)
      expect(state.heroTitle).toBe('Gruer du deg?')
    })
  })
  
  describe('Primary Message', () => {
    it('should return night message for 00:00-05:59', () => {
      const now = osloTime(2024, 1, 15, 3) // Monday 03:00
      const state = getAppState(now, t)
      expect(state.message).toBe('Du burde sove nå 😴')
    })
    
    it('should return countdown message on Wednesday 14:00 with lillelørdag suffix', () => {
      const now = osloTime(2024, 1, 17, 14) // Wednesday 14:00
      const state = getAppState(now, t)
      expect(state.message).toContain('til det er lillelørdag 🥳')
      expect(state.message).toContain('Det er bare')
    })

    it('should use next upcoming holiday within 60 days instead of default when holiday is before weekend', () => {
      const now = osloTime(2026, 12, 22, 12, 38) // Tuesday
      const state = getAppState(now, t, {
        nextHolidayAfterToday: { date: '2026-12-25', label: 'Første juledag', nameEn: 'Christmas Day' },
        holidayCountryCode: 'NO',
      })
      expect(state.message).toContain('til første juledag')
      expect(state.message).toContain('🎄')
      expect(state.message).not.toContain('til klokken er 16:00')
    })

    it('should use next upcoming holiday within 60 days instead of lillelørdag when holiday is before weekend', () => {
      const now = osloTime(2026, 12, 23, 12, 0) // Wednesday
      const state = getAppState(now, t, {
        nextHolidayAfterToday: { date: '2026-12-25', label: 'Første juledag', nameEn: 'Christmas Day' },
        holidayCountryCode: 'NO',
      })
      expect(state.message).toContain('til første juledag')
      expect(state.message).toContain('🎄')
      expect(state.message).not.toContain('lillelørdag')
    })

    it('should prefer weekend countdown when next holiday is after the upcoming weekend', () => {
      const now = osloTime(2026, 11, 26, 12, 0) // Thursday
      const state = getAppState(now, t, {
        nextHolidayAfterToday: { date: '2026-11-30', label: 'Mandagsholiday', nameEn: 'Monday Holiday' },
        holidayCountryCode: 'NO',
      })
      expect(state.message).toContain('til klokken er 16:00.')
      expect(state.message).not.toContain('mandagsholiday')
    })

    it('should use holiday countdown when holiday arrives before the upcoming weekend', () => {
      const now = osloTime(2026, 11, 24, 12, 0) // Tuesday
      const state = getAppState(now, t, {
        nextHolidayAfterToday: { date: '2026-11-26', label: 'Torsdagsholiday', nameEn: 'Thursday Holiday' },
        holidayCountryCode: 'NO',
      })
      expect(state.message).toContain('til torsdagsholiday')
      expect(state.message).not.toContain('til klokken er 16:00')
    })
    
    it('should return countdown message on Monday-Thursday 06:00-15:59', () => {
      const now = osloTime(2024, 1, 15, 10) // Monday 10:00
      const state = getAppState(now, t)
      expect(state.message).toContain('til klokken er 16:00.')
      expect(state.message).toContain('Det er bare')
    })
    
    it('should return "På tide å bevege seg hjemover nå! 😴" on Monday-Thursday 16:00+', () => {
      const now = osloTime(2024, 1, 15, 18) // Monday 18:00
      const state = getAppState(now, t)
      expect(state.message).toBe('På tide å bevege seg hjemover nå! 😴')
    })
    
    it('should return countdown to helg on Friday 06:00-15:59', () => {
      const now = osloTime(2024, 1, 19, 10) // Friday 10:00
      const state = getAppState(now, t)
      expect(state.message).toContain('til helg 🍾')
      expect(state.message).toContain('Det er bare')
    })

    it('should use national holiday suffix when provided for weekday countdown', () => {
      const monday = osloTime(2024, 5, 13, 10) // Monday 10:00
      const state = getAppState(monday, t, {
        holidayForToday: { label: 'Test Holiday', nameEn: 'Test Holiday' },
        holidayCountryCode: 'NO',
      })
      expect(state.message).toContain('til test holiday')
      expect(state.message).toContain('Det er bare')
    })

    it('should prefer custom day message over holiday on Friday', () => {
      const now = osloTime(2026, 3, 27, 10) // Good Friday / custom Easter copy
      const state = getAppState(now, t, {
        holidayForToday: { label: 'Some API Holiday', nameEn: 'Good Friday' },
        holidayCountryCode: 'NO',
      })
      expect(state.message).toContain('til påske 🐣')
    })
    
    it('should return "Ta deg en velfortjent øl" on Friday 16:00+', () => {
      const now = osloTime(2024, 1, 19, 18) // Friday 18:00
      const state = getAppState(now, t)
      expect(state.message).toBe('Ta deg en velfortjent øl')
    })
    
    it('should return Saturday message', () => {
      const now = osloTime(2024, 1, 20, 12) // Saturday
      const state = getAppState(now, t)
      expect(state.message).toBe('Det er lørdag, ta deg en øl 🍻')
    })
    
    it('should return Sunday message', () => {
      const now = osloTime(2024, 1, 21, 12) // Sunday
      const state = getAppState(now, t)
      expect(state.message).toBe('Det nærmer seg mandag 😭')
    })
  })
  
  describe('Friday Countdown', () => {
    it('should be hidden on Friday', () => {
      const now = osloTime(2024, 1, 19, 10) // Friday
      const state = getAppState(now, t)
      expect(state.fridayMessage).toBeUndefined()
    })
    
    it('should be shown on Monday', () => {
      const now = osloTime(2024, 1, 15, 10) // Monday
      const state = getAppState(now, t)
      expect(state.fridayMessage).toBeDefined()
      expect(state.fridayMessage).toContain('Det er helg om')
    })
    
    it('should be shown on Saturday', () => {
      const now = osloTime(2024, 1, 20, 12) // Saturday
      const state = getAppState(now, t)
      expect(state.fridayMessage).toBeDefined()
      expect(state.fridayMessage).toContain('Det er helg om')
    })
    
    it('should be shown on Sunday', () => {
      const now = osloTime(2024, 1, 21, 12) // Sunday
      const state = getAppState(now, t)
      expect(state.fridayMessage).toBeDefined()
      expect(state.fridayMessage).toContain('Det er helg om')
    })
  })
  
  describe('Countdown Formatting', () => {
    it('should format countdown with proper Norwegian grammar', () => {
      // Test at a specific time to verify formatting
      const now = osloTime(2024, 1, 15, 13, 30) // Monday 13:30
      const state = getAppState(now, t)
      
      // Should contain time units
      expect(state.message).toMatch(/timer|time/)
      expect(state.message).toMatch(/minutter|minutt/)
      expect(state.message).toMatch(/sekunder|sekund/)
    })
  })
  
  describe('Weekend start hour', () => {
    it('should use custom weekend start hour in countdown copy', () => {
      const now = osloTime(2024, 1, 15, 10) // Monday 10:00
      const state = getAppState(now, t, { weekendStartHour: 14 })
      expect(state.message).toContain('til klokken er 14:00.')
    })

    it('should treat Friday 14:00 as weekend when start hour is 14', () => {
      const now = osloTime(2024, 1, 19, 14) // Friday 14:00
      const state = getAppState(now, t, { weekendStartHour: 14 })
      expect(state.heroTitle).toBe('Det er helg! 🍻')
    })

    it('should show pre-beer hour one hour before custom weekend start', () => {
      const now = osloTime(2024, 1, 19, 13) // Friday 13:00
      const state = getAppState(now, t, { weekendStartHour: 14 })
      expect(state.heroTitle).toBe('Ei litta før-øl nå? 🤫')
    })
  })

  describe('Timezone Handling', () => {
    it('should always use Europe/Oslo timezone', () => {
      // Create time in UTC and verify it's converted to Oslo
      const utcTime = DateTime.utc(2024, 1, 19, 16, 0) // Friday 16:00 UTC
      const state = getAppState(utcTime, t)
      
      // Should still work correctly (getAppState converts to Oslo internally)
      expect(state.heroTitle).toBeDefined()
      expect(state.message).toBeDefined()
    })
  })
})
