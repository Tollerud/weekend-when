'use client'

import { useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'

const BUY_ME_BEER_IFRAME_URL =
  'https://buymeacoffee.com/widget/page/VLP5DwPC23?color=%23FFDD00&description=Support%20my%20work'

export default function SupportBeerWidget() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { t } = useLanguage()

  return (
    <>
      <div className="z-40 flex w-full items-end justify-center gap-3 bg-gray-50 px-4 py-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] dark:bg-gray-900 md:fixed md:left-4 md:w-auto md:justify-start md:bg-transparent md:px-0 md:py-0 md:pb-0 md:bottom-[calc(env(safe-area-inset-bottom)+4.5rem)]">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-black dark:text-white"
          aria-label="Open support modal"
        >
          <svg viewBox="0 0 120 220" className="h-16 w-14 overflow-visible">
            <defs>
              <clipPath id="beer-liquid-mask">
                <path d="M24 26 Q60 10 96 26 L84 198 Q60 208 36 198 Z" />
              </clipPath>
            </defs>
            <path
              d="M10 18 Q60 0 110 18 L96 210 Q60 222 24 210 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g clipPath="url(#beer-liquid-mask)">
              <path
                className="beer-fill-anim-svg"
                d="M24 198 L24 42 Q60 30 96 42 L96 198 Q60 208 36 198 Z"
                fill="#fb923c"
              />
              <path
                className="beer-foam-anim-svg"
                d="M24 36 Q60 24 96 36 L96 46 Q60 34 24 46 Z"
                fill="rgba(254, 243, 199, 0.95)"
              />
            </g>
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="max-w-[150px] cursor-pointer rounded-2xl bg-white px-3 py-2 text-left text-sm font-medium text-gray-900 shadow-lg ring-1 ring-black/10 transition hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-100 dark:ring-white/10 dark:hover:bg-gray-700"
          aria-label="Open support modal"
        >
          {t.support.buyMeBeer}
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="relative h-[85vh] w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-gray-700 hover:bg-white dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              aria-label="Close support modal"
            >
              ×
            </button>
            <iframe
              src={BUY_ME_BEER_IFRAME_URL}
              title="Buy me a beer"
              className="h-full w-full border-0"
            />
          </div>
        </div>
      )}
    </>
  )
}
