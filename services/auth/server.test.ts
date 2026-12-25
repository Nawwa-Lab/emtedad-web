import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authServerApi } from './server'

const serverRequest = vi.hoisted(() => vi.fn())
vi.mock('server-only', () => ({}))
vi.mock('@/services/http/server', () => ({ serverRequest }))

beforeEach(() => serverRequest.mockReset())

describe('token previews', () => {
  it('previews invitations without caching', async () => {
    serverRequest.mockResolvedValue({ valid: false, reason: 'INVALID_OR_UNAVAILABLE' })

    await authServerApi.previewInvitation('member', 'secret-token')

    expect(serverRequest).toHaveBeenCalledWith('/api/v1/invitations/preview', {
      method: 'POST',
      cache: 'no-store',
      body: { type: 'member', token: 'secret-token' },
    })
  })

  it('previews reset tokens without caching', async () => {
    serverRequest.mockResolvedValue({ valid: true, expiresAt: '2026-11-03T12:30:00.000Z' })

    await authServerApi.previewResetPassword('secret-token')

    expect(serverRequest).toHaveBeenCalledWith('/api/v1/auth/reset-password/preview', {
      method: 'POST',
      cache: 'no-store',
      body: { token: 'secret-token' },
    })
  })

  it('rejects a malformed preview', async () => {
    serverRequest.mockResolvedValue({ valid: true })

    await expect(authServerApi.previewInvitation('member', 'secret-token')).rejects.toThrow()
  })
})
