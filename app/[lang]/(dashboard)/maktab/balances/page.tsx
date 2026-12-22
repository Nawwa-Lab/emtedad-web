import { workspaceServerApi } from '@/services/workspace/server'
import type { TeamMember } from '@/services/workspace/types'
import BalancesView, { type MemberCap } from './view'

function toMemberCaps(members: TeamMember[], perMemberCap: number): MemberCap[] {
  return members
    .map((m) => ({
      id: m.accountId,
      name: m.name ?? m.accountId,
      used: Number(m.serviceMetrics?.monthlyUsage ?? 0),
      cap: Number(m.cap?.monthlyUsage ?? 0) || perMemberCap,
    }))
    .filter((m) => m.cap > 0)
    .sort((a, b) => b.used / b.cap - a.used / a.cap)
}

export default async function BalancesPage() {
  const officeRes = await workspaceServerApi.getOffice('organization').catch(() => null)
  const office = officeRes?.data ?? null
  const orgId = office?.organization?.organizationId
  const teamRes = orgId ? await workspaceServerApi.getTeam(orgId).catch(() => null) : null
  const teamItems = teamRes?.data.items ?? []

  const bal = office?.balance
  const perCap =
    teamItems.length > 0 ? Math.round((office?.humanServiceCap ?? 0) / teamItems.length) : 0

  return (
    <BalancesView
      organization={office?.organization?.name ?? ''}
      shahamham={{
        balance: Number(bal?.spendableAmount ?? 0),
        monthDelta: Number(bal?.monthlyEarnings ?? 0),
        decay: Number(bal?.upcomingDecay?.projectedDecay ?? 0),
      }}
      credit={{
        limit: Number(bal?.creditLimit ?? 0),
        used: Number(bal?.creditLimit ?? 0) - Number(bal?.availableCredit ?? 0),
      }}
      servicesCap={office?.humanServiceCap ?? 0}
      servicesUsed={Number(bal?.deliveredHours ?? 0)}
      members={toMemberCaps(teamItems, perCap)}
    />
  )
}
