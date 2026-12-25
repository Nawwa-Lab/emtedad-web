import { unstable_rethrow } from 'next/navigation'

/** Lets a page render without optional data when its request fails; redirects still apply. */
export async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request
  } catch (error) {
    unstable_rethrow(error)
    return null
  }
}
