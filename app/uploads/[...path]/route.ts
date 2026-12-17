import { getApiBaseUrl } from '@/services/http/config'

export const runtime = 'nodejs'

type RouteContext = { params: Promise<{ path: string[] }> }

async function proxy(request: Request, context: RouteContext) {
  const { path } = await context.params
  if (path.some((segment) => !segment || segment === '.' || segment === '..')) {
    return new Response('Invalid path.', { status: 400 })
  }

  const upstream = await fetch(
    `${getApiBaseUrl()}/uploads/${path.map(encodeURIComponent).join('/')}`,
    { method: 'GET', redirect: 'manual' },
  )

  if (!upstream.ok) {
    return new Response(null, { status: upstream.status })
  }

  const headers = new Headers()
  const contentType = upstream.headers.get('content-type')
  if (contentType) headers.set('content-type', contentType)
  const cacheControl = upstream.headers.get('cache-control')
  if (cacheControl) headers.set('cache-control', cacheControl)

  return new Response(upstream.body, { status: 200, headers })
}

export const GET = proxy
