'use client'

import { useState } from 'react'

const BUY_ME_BEER_IFRAME_URL =
  'https://buymeacoffee.com/widget/page/VLP5DwPC23?color=%23FFDD00&description=Support%20my%20work'

export default function SupportBeerWidget() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <div className="fixed left-4 bottom-20 z-40 flex items-end gap-3">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="beer-glass-taper relative h-16 w-10 cursor-pointer overflow-hidden rounded-t-sm border-2 border-gray-500/70 bg-white/20 dark:border-white/80 dark:bg-transparent"
          aria-label="Open support modal"
        >
          <div className="beer-fill-anim absolute inset-x-0 bottom-0 bg-orange-400" />
          <div className="beer-foam-anim absolute left-0 right-0 h-2.5 bg-amber-100/95" />
        </button>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="max-w-[210px] rounded-2xl bg-white px-3 py-2 text-left text-sm font-medium text-gray-900 shadow-lg ring-1 ring-black/10 transition hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-100 dark:ring-white/10 dark:hover:bg-gray-700"
          aria-label="Open support modal"
        >
          Do you want to buy me a beer? 🥹
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="relative h-[85vh] w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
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
