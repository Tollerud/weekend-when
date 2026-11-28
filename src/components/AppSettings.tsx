'use client'

import { useMemo, type ReactNode } from 'react'
import { Moon, Settings2, Sun } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useLanguage } from '@/contexts/LanguageContext'
import { HOLIDAY_COUNTRY_OPTIONS, type HolidayCountryCode } from '@/lib/holidayRegions'
import { intlLocale } from '@/lib/intlLocale'
import { cn } from '@/lib/utils'
import {
  formatWeekendStartTime,
  WEEKEND_START_HOUR_OPTIONS,
  type WeekendStartHour,
} from '@/lib/weekendStartHour'
import type { Translations } from '@/types/translations'

const languages = [
  { code: 'no' as const, flag: '🇳🇴', name: 'Norsk' },
  { code: 'en' as const, flag: '🇬🇧', name: 'English' },
  { code: 'is' as const, flag: '🇮🇸', name: 'Íslenska' },
  { code: 'sv' as const, flag: '🇸🇪', name: 'Svenska' },
  { code: 'da' as const, flag: '🇩🇰', name: 'Dansk' },
  { code: 'fi' as const, flag: '🇫🇮', name: 'Suomi' },
]

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="eyebrow text-muted-foreground">{label}</h3>
      {children}
    </section>
  )
}

/** A grid of choices where the picked one is lime, like a segmented control that wraps. */
function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40',
        selected
          ? 'border-primary bg-primary font-medium text-primary-foreground'
          : 'bg-card text-foreground hover:border-muted-foreground/40 hover:bg-accent',
      )}
    >
      {children}
    </button>
  )
}

interface AppSettingsProps {
  t: Translations
  isDark: boolean
  onThemeChange: (dark: boolean) => void
  weekendStartHour: WeekendStartHour
  setWeekendStartHour: (hour: WeekendStartHour) => void
  regionOverride: HolidayCountryCode | null
  setRegionOverride: (code: HolidayCountryCode | null) => void
}

export default function AppSettings({
  t,
  isDark,
  onThemeChange,
  weekendStartHour,
  setWeekendStartHour,
  regionOverride,
  setRegionOverride,
}: AppSettingsProps) {
  const { language, setLanguage } = useLanguage()

  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([intlLocale(language)], { type: 'region' })
    } catch {
      return new Intl.DisplayNames(['en-GB'], { type: 'region' })
    }
  }, [language])

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t.settings.chooseTitle} title={t.settings.chooseTitle}>
          <Settings2 className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 sm:max-w-sm" closeLabel={t.bars.close}>
        <SheetHeader>
          <SheetTitle>{t.settings.chooseTitle}</SheetTitle>
          <SheetDescription className="sr-only">{t.site.name}</SheetDescription>
        </SheetHeader>
        <SheetBody className="flex flex-col gap-8">
          <Section label={`${t.weekendStart.fridayLabel} · ${t.weekendStart.chooseTitle}`}>
            <div className="grid grid-cols-3 gap-2">
              {WEEKEND_START_HOUR_OPTIONS.map((hour) => (
                <Choice key={hour} selected={weekendStartHour === hour} onClick={() => setWeekendStartHour(hour)}>
                  <span className="w-full text-center font-mono tabular-nums">{formatWeekendStartTime(hour)}</span>
                </Choice>
              ))}
            </div>
          </Section>

          <Section label={t.languageSelector.chooseTitle}>
            <div className="grid grid-cols-2 gap-2">
              {languages.map((lang) => (
                <Choice key={lang.code} selected={language === lang.code} onClick={() => setLanguage(lang.code)}>
                  <span aria-hidden>{lang.flag}</span>
                  {lang.name}
                </Choice>
              ))}
            </div>
          </Section>

          <Section label={t.holidayRegion.chooseTitle}>
            <div className="grid grid-cols-2 gap-2">
              <Choice selected={regionOverride === null} onClick={() => setRegionOverride(null)}>
                <span aria-hidden>🌍</span>
                <span className="truncate">{t.holidayRegion.sameAsLanguage}</span>
              </Choice>
              {HOLIDAY_COUNTRY_OPTIONS.map(({ code, flag }) => (
                <Choice key={code} selected={regionOverride === code} onClick={() => setRegionOverride(code)}>
                  <span aria-hidden>{flag}</span>
                  <span className="truncate">{regionNames.of(code) ?? code}</span>
                </Choice>
              ))}
            </div>
          </Section>

          <Section label={t.settings.theme}>
            <ToggleGroup
              value={isDark ? 'dark' : 'light'}
              onValueChange={(v) => onThemeChange(v === 'dark')}
              className="w-full"
              aria-label={t.settings.theme}
            >
              <ToggleGroupItem value="light" className="flex-1">
                <Sun /> {t.settings.light}
              </ToggleGroupItem>
              <ToggleGroupItem value="dark" className="flex-1">
                <Moon /> {t.settings.dark}
              </ToggleGroupItem>
            </ToggleGroup>
          </Section>
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}
