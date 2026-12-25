import 'server-only'

import { ApiError } from '@/services/http/error'
import { unstable_rethrow } from 'next/navigation'

type TokenCheck<T> =
  | { status: 'valid'; preview: T }
  | { status: 'unavailable' }
  | { status: 'retry'; rateLimited: boolean }

export function parseToken(token: string | string[] | undefined) {
  return typeof token === 'string' && token.length > 0 && token.length <= 128 ? token : null
}

export async function checkToken<T extends { valid: boolean }>(
  request: Promise<T>,
): Promise<TokenCheck<Extract<T, { valid: true }>>> {
  try {
    const preview = await request
    return preview.valid
      ? { status: 'valid', preview: preview as Extract<T, { valid: true }> }
      : { status: 'unavailable' }
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ApiError && error.status === 400) return { status: 'unavailable' }
    return { status: 'retry', rateLimited: error instanceof ApiError && error.status === 429 }
  }
}
