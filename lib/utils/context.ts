import type { ActiveContext, Role, User } from '@/contexts/UserContext'

export const officeAdminRoles: Role[] = ['org_admin', 'emtedad_admin']

export const canSwitchContext = (role: Role) => role === 'org_admin' || role === 'team_worker'

/** Admin-only office pages, and the tab showing the same content in the personal offices. */
const adminOfficeTabs: Record<string, string> = {
  '/maktab/saved': 'saved',
  '/maktab/messages': 'messages',
  '/maktab/notifications': 'notifications',
}

const organizationRoutes = [
  '/namliya',
  '/hakima',
  '/genny',
  '/alaesh-andak/request/create',
  ...Object.keys(adminOfficeTabs),
]
const communityRoutes = ['/shbeik-lbeik', '/fahs-mahs']

const matchesRoute = (pathname: string, route: string) =>
  pathname === route || pathname.startsWith(`${route}/`)

export const isPathAllowedInContext = (pathname: string, context: ActiveContext) => {
  const unavailableRoutes = context === 'org' ? communityRoutes : organizationRoutes
  return !unavailableRoutes.some((route) => matchesRoute(pathname, route))
}

/** Accepts only same-site paths, so the `redirect` parameter cannot leave the app. */
export const getReturnTo = (redirect: string | string[] | undefined) => {
  if (typeof redirect !== 'string' || !redirect.startsWith('/')) return null

  const base = 'http://app.local'
  if (!URL.canParse(redirect, base)) return null

  const url = new URL(redirect, base)
  if (url.origin !== base || url.pathname === '/context-selection') return null
  return `${url.pathname}${url.search}${url.hash}`
}

/** Sends everyone but admins acting for their organization to the matching personal office tab. */
export const officeHref = (path: string, user: Pick<User, 'role' | 'activeContext'> | null) => {
  const tab = adminOfficeTabs[path]
  const isOfficeAdmin = user?.activeContext === 'org' && officeAdminRoles.includes(user.role)
  return tab && !isOfficeAdmin ? `/maktab?tab=${tab}` : path
}
