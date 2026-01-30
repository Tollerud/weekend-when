import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const ENGLISH_DOMAIN = 'weekend.tollerud.no'
const NORWEGIAN_DOMAIN = 'helg.tollerud.no'

const LOCALE_PATHS = ['/en', '/da', '/fi', '/is', '/sv']

function isLocalePath(pathname: string): boolean {
  return LOCALE_PATHS.some((locale) => pathname === locale || pathname.startsWith(`${locale}/`))
}

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') ?? ''
  const pathname = request.nextUrl.pathname

  // weekend.tollerud.no → always send to /en
  if (host === ENGLISH_DOMAIN && !pathname.startsWith('/en')) {
    const url = request.nextUrl.clone()
    url.pathname = '/en'
    return NextResponse.redirect(url, 302)
  }

  // helg.home.tollerud.no → Norwegian: redirect any locale path to root
  if (host === NORWEGIAN_DOMAIN && isLocalePath(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url, 302)
  }

  return NextResponse.next()
}
