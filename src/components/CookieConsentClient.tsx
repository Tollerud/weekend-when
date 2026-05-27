'use client'

import { useEffect } from 'react'
import * as CookieConsent from 'vanilla-cookieconsent'

const UMAMI_SCRIPT_SRC = 'https://analytics.tollerud.no/script.js'
const UMAMI_WEBSITE_ID = 'd4a16b3e-26fb-4de4-ade5-e1541d812489'
const BMC_SCRIPT_SRC = 'https://cdnjs.buymeacoffee.com/1.0.0/widget.prod.min.js'
const BMC_ID = 'VLP5DwPC23'

function loadUmami() {
  if (typeof document === 'undefined') return

  const existing = document.querySelector<HTMLScriptElement>(
    `script[src="${UMAMI_SCRIPT_SRC}"][data-website-id="${UMAMI_WEBSITE_ID}"]`
  )
  if (existing) return

  const script = document.createElement('script')
  script.src = UMAMI_SCRIPT_SRC
  script.defer = true
  script.dataset.websiteId = UMAMI_WEBSITE_ID
  document.head.appendChild(script)
}

function loadBuyMeCoffeeWidget() {
  if (typeof document === 'undefined') return

  const existing = document.querySelector<HTMLScriptElement>(
    `script[src="${BMC_SCRIPT_SRC}"][data-name="BMC-Widget"][data-id="${BMC_ID}"]`
  )
  if (existing) return

  const script = document.createElement('script')
  script.setAttribute('src', BMC_SCRIPT_SRC)
  script.setAttribute('data-name', 'BMC-Widget')
  script.setAttribute('data-cfasync', 'false')
  script.setAttribute('data-id', BMC_ID)
  script.setAttribute('data-description', 'Support me on Buy me a coffee!')
  script.setAttribute('data-message', 'Hey! Can I please have a beer? 🥹')
  script.setAttribute('data-color', '#FF813F')
  script.setAttribute('data-position', 'Right')
  script.setAttribute('data-x_margin', '18')
  script.setAttribute('data-y_margin', '18')
  script.onload = () => {
    // BMC widget listens for page lifecycle events; when injected dynamically
    // we re-fire DOMContentLoaded to trigger widget initialization.
    const event = document.createEvent('Event')
    event.initEvent('DOMContentLoaded', false, false)
    window.dispatchEvent(event)
  }
  document.head.appendChild(script)
}

function unloadBuyMeCoffeeWidget() {
  if (typeof document === 'undefined') return

  const script = document.querySelector<HTMLScriptElement>(
    `script[src="${BMC_SCRIPT_SRC}"][data-name="BMC-Widget"][data-id="${BMC_ID}"]`
  )
  script?.remove()

  // Best-effort cleanup of widget nodes injected by the vendor script.
  document.querySelectorAll('#bmc-wbtn, .bmc-btn, .bmc-widget, iframe[title*="Buy Me a Coffee"]').forEach((el) => {
    el.remove()
  })
}

function readConsentCookieValue(): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith('cc_cookie='))
  if (!match) return null
  return match.slice('cc_cookie='.length)
}

function hasCategoryConsent(category: string): boolean {
  const cc = CookieConsent as any

  // Primary API check.
  if (cc.acceptedCategory?.(category)) return true

  // Fallback: parse the consent payload directly.
  // Example shape:
  // {"categories":["necessary","analytics","support"], ...}
  const raw = readConsentCookieValue()
  if (!raw) return false

  try {
    const decoded = decodeURIComponent(raw)
    const parsed = JSON.parse(decoded) as { categories?: string[] }
    return Array.isArray(parsed.categories) && parsed.categories.includes(category)
  } catch {
    return false
  }
}

export default function CookieConsentClient() {
  useEffect(() => {
    // Initialize CookieConsent once on the client
    // Docs: https://cookieconsent.orestbida.com/
    const instance = (CookieConsent as any).run({
      categories: {
        necessary: {
          enabled: true,
          readOnly: true,
        },
        analytics: {},
        support: {},
      },
      language: {
        default: 'en',
        translations: {
          en: {
            consentModal: {
              title: 'We use cookies',
              description:
                'We use cookies to understand how our site is used and to improve the experience. You can change your choice at any time.',
              acceptAllBtn: 'Accept all',
              acceptNecessaryBtn: 'Reject non-essential',
              showPreferencesBtn: 'Manage preferences',
            },
            preferencesModal: {
              title: 'Manage cookie preferences',
              acceptAllBtn: 'Accept all',
              acceptNecessaryBtn: 'Reject non-essential',
              savePreferencesBtn: 'Save preferences',
              closeIconLabel: 'Close modal',
              sections: [
                {
                  title: 'Strictly necessary cookies',
                  description:
                    'These cookies are required for the basic functionality of the site and cannot be disabled.',
                },
                {
                  title: 'Analytics cookies',
                  description:
                    'These cookies help us understand how visitors interact with the site. All data is anonymized.',
                  linkedCategory: 'analytics',
                },
                {
                  title: 'Support widget',
                  description:
                    'Enables the Buy Me a Coffee button. It only appears if you allow this category.',
                  linkedCategory: 'support',
                },
              ],
            },
          },
        },
      },
      onConsent: () => {
        if (hasCategoryConsent('analytics')) {
          loadUmami()
        }
        if (hasCategoryConsent('support')) {
          loadBuyMeCoffeeWidget()
        }
      },
      onChange: () => {
        if (hasCategoryConsent('analytics')) {
          loadUmami()
        }
        if (hasCategoryConsent('support')) {
          loadBuyMeCoffeeWidget()
        } else {
          unloadBuyMeCoffeeWidget()
        }
      },
    })

    // In case user had already consented before this mount
    if (hasCategoryConsent('analytics')) {
      loadUmami()
    }
    if (hasCategoryConsent('support')) {
      loadBuyMeCoffeeWidget()
    }

    return () => {
      // No explicit destroy API required; banner is global
      void instance
    }
  }, [])

  return null
}

