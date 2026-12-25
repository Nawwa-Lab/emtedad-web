import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { refreshLapsedSession } from './session-refresh'

vi.mock('@/services/http/config', () => ({ getApiBaseUrl: () => 'http://gateway' }))

const fetchMock = vi.fn()
const pageRequest = (cookie: string) =>
  new NextRequest('http://app.test/ar/namliya', { headers: { cookie } })

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockReset().mockImplementation(async () => {
    const headers = new Headers()
    headers.append('set-cookie', 'app.sid=new; Max-Age=1200; Path=/; HttpOnly')
    headers.append('set-cookie', 'app.sid_refresh=next; Max-Age=9000; Path=/; HttpOnly')
    return new Response(null, { status: 204, headers })
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('refreshLapsedSession', () => {
  it('renews the session for the page and the browser', async () => {
    const request = pageRequest('app.sid_refresh=lapsed-1')

    const setCookies = await refreshLapsedSession(request)

    expect(setCookies).toHaveLength(2)
    expect(request.cookies.get('app.sid')?.value).toBe('new')
    expect(request.cookies.get('app.sid_refresh')?.value).toBe('next')
    expect(request.headers.get('cookie')).toContain('app.sid=new')
  })

  it('uses a refresh token once for parallel requests', async () => {
    const requests = Array.from({ length: 3 }, () => pageRequest('app.sid_refresh=lapsed-2'))

    await Promise.all(requests.map(refreshLapsedSession))

    expect(fetchMock).toHaveBeenCalledTimes(1)
    for (const request of requests) expect(request.cookies.get('app.sid')?.value).toBe('new')
  })

  it('leaves active sessions and signed-out visitors alone', async () => {
    await refreshLapsedSession(pageRequest('app.sid=active; app.sid_refresh=token'))
    await refreshLapsedSession(pageRequest('NEXT_LOCALE=ar'))

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('continues without a session when the refresh is rejected', async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 401 }))

    expect(await refreshLapsedSession(pageRequest('app.sid_refresh=dead'))).toEqual([])
  })
})
