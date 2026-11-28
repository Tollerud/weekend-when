'use client'

import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useLanguage } from '@/contexts/LanguageContext'

const BUY_ME_BEER_IFRAME_URL =
  'https://buymeacoffee.com/widget/page/VLP5DwPC23?color=%23e0ed34&description=Support%20my%20work'

/** A small glass that fills when the page loads. */
function Glass() {
  return (
    <svg viewBox="0 0 120 220" className="h-5 w-3 overflow-visible" aria-hidden>
      <defs>
        <clipPath id="beer-liquid-mask">
          <path d="M24 26 Q60 10 96 26 L84 198 Q60 208 36 198 Z" />
        </clipPath>
      </defs>
      <path
        d="M10 18 Q60 0 110 18 L96 210 Q60 222 24 210 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g clipPath="url(#beer-liquid-mask)">
        <path className="beer-fill-anim-svg" d="M24 198 L24 42 Q60 30 96 42 L96 198 Q60 208 36 198 Z" fill="#f59e0b" />
        <path
          className="beer-foam-anim-svg"
          d="M24 36 Q60 24 96 36 L96 46 Q60 34 24 46 Z"
          fill="rgba(254, 243, 199, 0.95)"
        />
      </g>
    </svg>
  )
}

export default function SupportBeerWidget() {
  const { t } = useLanguage()

  return (
    <Dialog>
      <DialogTrigger
        className="flex cursor-pointer items-center gap-2 text-foreground underline-offset-4 hover:underline"
        title={t.support.buyMeBeer}
      >
        <Glass />
        {t.support.short}
      </DialogTrigger>
      <DialogContent closeLabel={t.bars.close} className="h-[85dvh] overflow-hidden p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">{t.support.short}</DialogTitle>
        <DialogDescription className="sr-only">{t.support.buyMeBeer}</DialogDescription>
        <iframe src={BUY_ME_BEER_IFRAME_URL} title={t.support.short} className="h-full w-full border-0 bg-white" />
      </DialogContent>
    </Dialog>
  )
}
