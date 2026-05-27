'use client'

import { useEffect } from 'react'
import * as CookieConsent from 'vanilla-cookieconsent'

const UMAMI_SCRIPT_SRC = 'https://analytics.tollerud.no/script.js'
const UMAMI_WEBSITE_ID = 'd4a16b3e-26fb-4de4-ade5-e1541d812489'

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

function hasCategoryConsent(category: string): boolean {
  const cc = CookieConsent as any

  try {
    return Boolean(cc.acceptedCategory?.(category))
  } catch {
    return false
  }
}

function notifySupportConsentChanged() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent('support-consent-changed', {
      detail: { enabled: hasCategoryConsent('support') },
    })
  )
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
                    'Enables the support widget. It only appears if you allow this category.',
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
        notifySupportConsentChanged()
      },
      onChange: () => {
        if (hasCategoryConsent('analytics')) {
          loadUmami()
        }
        notifySupportConsentChanged()
      },
    })

    // In case user had already consented before this mount
    if (hasCategoryConsent('analytics')) {
      loadUmami()
    }
    notifySupportConsentChanged()

    return () => {
      // No explicit destroy API required; banner is global
      void instance
    }
  }, [])

  return null
}

