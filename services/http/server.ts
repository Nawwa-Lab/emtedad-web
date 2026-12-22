import 'server-only'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { getApiBaseUrl } from './config'
import { ApiError } from './error'
import { createUrl, requestFromUrl, type RequestOptions } from './request'

export async function serverRequest<T>(path: string, options: RequestOptions = {}) {
  const { query, headers: initialHeaders, ...init } = options
  const headers = new Headers(initialHeaders)
  const cookieStore = await cookies()

  if (cookieStore.size) headers.set('cookie', cookieStore.toString())

  try {
    return await requestFromUrl<T>(`${getApiBaseUrl()}${createUrl(path, query)}`, {
      ...init,
      headers,
    })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      const locale = await getLocale().catch(() => 'ar')
      redirect(`/${locale}/login`)
    }
    throw error
  }
}
