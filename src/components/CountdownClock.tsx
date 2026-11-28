import type { Countdown } from '@/services/timeEngine'
import type { Translations } from '@/types/translations'

const pad = (n: number) => String(Math.max(0, n)).padStart(2, '0')

/** The running countdown as a big mono clock, with the sentence around it. */
export default function CountdownClock({ countdown, t }: { countdown: Countdown; t: Translations }) {
  const units = [
    { value: countdown.hours, label: t.timeUnits.timer },
    { value: countdown.minutes, label: t.timeUnits.minutter },
    { value: countdown.seconds, label: t.timeUnits.sekunder },
  ]
  const spoken = `${t.message.itsJust} ${countdown.hours} ${t.timeUnits.timer} ${countdown.minutes} ${t.timeUnits.minutter} ${countdown.label}`

  return (
    <div className="flex flex-col gap-3">
      <p className="text-lg text-muted-foreground sm:text-xl">{t.message.itsJust}</p>
      <div role="timer" aria-label={spoken} className="flex items-start gap-1 sm:gap-3">
        {units.map((u, i) => (
          <div key={u.label} className="flex items-start gap-1 sm:gap-3">
            {i > 0 && (
              <span
                aria-hidden
                className="font-mono text-[clamp(3rem,14vw,7rem)] leading-none text-muted-foreground/50"
              >
                :
              </span>
            )}
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[clamp(3rem,14vw,7rem)] leading-none font-medium tracking-tight tabular-nums">
                {pad(u.value)}
              </span>
              <span className="eyebrow text-muted-foreground">{u.label}</span>
            </div>
          </div>
        ))}
      </div>
      <p className="text-lg text-foreground sm:text-xl">{countdown.label}</p>
    </div>
  )
}
