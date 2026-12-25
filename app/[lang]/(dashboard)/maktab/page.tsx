import { redirect } from '@/i18n/navigation'
import { getCurrentUser } from '@/services/auth/server'
import { getLocale } from 'next-intl/server'
import { CommunityOffice } from './community-office'
import { WorkerOffice } from './worker-office'

export default async function MaktabGateway() {
  const [{ account }, locale] = await Promise.all([getCurrentUser(), getLocale()])
  const { role, activeContext } = account

  if (role === 'emtedad_admin') redirect({ href: '/maktab/network', locale })
  if (role === 'org_admin' && activeContext === 'org')
    redirect({ href: '/maktab/balances', locale })
  if (role === 'team_worker' && activeContext !== 'community') return <WorkerOffice />
  return <CommunityOffice />
}
