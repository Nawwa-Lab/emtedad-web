import { notFound } from 'next/navigation'
import { ApiError } from './error'

const NOT_FOUND_STATUSES = [400, 403, 404]

/** Shows the 404 page for missing or forbidden records; other failures and redirects continue. */
export async function orNotFound<T>(request: Promise<T>): Promise<T> {
  try {
    return await request
  } catch (error) {
    if (error instanceof ApiError && NOT_FOUND_STATUSES.includes(error.status)) notFound()
    throw error
  }
}
