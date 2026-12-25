import { expect, it, vi } from 'vitest'
import { serverRequest } from './server'

const requestFromUrl = vi.hoisted(() => vi.fn())
vi.mock('server-only', () => ({}))
vi.mock('next-intl/server', () => ({ getLocale: async () => 'ar' }))
vi.mock('next/headers', () => ({
  cookies: async () => ({
    getAll: () => [
      { name: 'app.sid', value: 'active' },
      { name: 'app.sid_refresh', value: 'single-use' },
    ],
  }),
}))
vi.mock('./config', () => ({ getApiBaseUrl: () => 'http://gateway' }))
vi.mock('./request', () => ({ createUrl: (path: string) => path, requestFromUrl }))

it('never forwards the single-use refresh token', async () => {
  await serverRequest('/api/v1/users/me')

  const [, { headers }] = requestFromUrl.mock.calls[0]
  expect(headers.get('cookie')).toBe('app.sid=active')
})
