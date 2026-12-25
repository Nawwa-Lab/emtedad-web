import { describe, expect, it } from 'vitest'
import { ApiError } from './error'
import { orNotFound } from './or-not-found'

describe('orNotFound', () => {
  it.each([400, 403, 404])('shows the 404 page for status %i', async (status) => {
    const request = Promise.reject(new ApiError(status, 'failed'))
    await expect(orNotFound(request)).rejects.toMatchObject({
      digest: expect.stringContaining('404'),
    })
  })

  it('keeps server failures and redirects', async () => {
    const failure = new ApiError(500, 'failed')
    await expect(orNotFound(Promise.reject(failure))).rejects.toBe(failure)

    const redirect = Object.assign(new Error('NEXT_REDIRECT'), { digest: 'NEXT_REDIRECT;/login' })
    await expect(orNotFound(Promise.reject(redirect))).rejects.toBe(redirect)
  })
})
