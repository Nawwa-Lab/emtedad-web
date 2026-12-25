import { getApiBaseUrl } from '@/services/http/config'
import type { NextRequest } from 'next/server'

const REFRESH_SUFFIX = '_refresh'
const REUSE_MS = 10_000

const refreshes = new Map<string, Promise<string[]>>()

async function requestRefresh(cookie: string): Promise<string[]> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/session/refresh`, {
      method: 'POST',
      headers: { cookie },
      cache: 'no-store',
    })
    return response.ok ? response.headers.getSetCookie() : []
  } catch {
    // The page can still render or redirect to login without a renewed session.
    return []
  }
}

/**
 * Renews a lapsed session before the page renders, because Server Components cannot save cookies.
 *
 * Refresh tokens work once, so requests carrying the same token share one refresh for a short time.
 * Updates the cookies on `request` and returns the `Set-Cookie` values the browser needs.
 */
export async function refreshLapsedSession(request: NextRequest): Promise<string[]> {
  const refresh = request.cookies.getAll().find(({ name }) => name.endsWith(REFRESH_SUFFIX))
  if (!refresh?.value) return []
  if (request.cookies.get(refresh.name.slice(0, -REFRESH_SUFFIX.length))?.value) return []

  let pending = refreshes.get(refresh.value)
  if (!pending) {
    pending = requestRefresh(`${refresh.name}=${encodeURIComponent(refresh.value)}`)
    refreshes.set(refresh.value, pending)
    setTimeout(() => refreshes.delete(refresh.value), REUSE_MS).unref()
  }

  const setCookies = await pending
  for (const setCookie of setCookies) {
    const [pair] = setCookie.split(';')
    const separator = pair.indexOf('=')
    request.cookies.set(
      decodeURIComponent(pair.slice(0, separator)),
      decodeURIComponent(pair.slice(separator + 1)),
    )
  }
  return setCookies
}
