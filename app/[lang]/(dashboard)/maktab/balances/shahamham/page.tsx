import { UnauthorizedDialog } from '@/components/UnauthorizedDialog'
import { getCurrentUser } from '@/services/auth/server'
import { orNull } from '@/services/http/or-null'
import { workspaceServerApi } from '@/services/workspace/server'
import type { ShahamhamMonthlyEarning, TeamMember } from '@/services/workspace/types'
import ShahamhamView, { type ActivityMember, type ChartEntry, type DecayRow } from './view'

function toActivityMembers(members: TeamMember[]): ActivityMember[] {
  return members.map((m) => ({
    id: m.accountId,
    name: m.name ?? m.accountId,
    hours: m.serviceMetrics?.deliveredHours ? Number(m.serviceMetrics.deliveredHours) : null,
  }))
}

function toChartEntries(monthly: ShahamhamMonthlyEarning[]): ChartEntry[] {
  const max = Math.max(...monthly.map((e) => e.earned), 1)
  return monthly.map((e) => ({
    month: e.month,
    value: e.earned,
    height: Math.round((e.earned / max) * 100),
  }))
}

function toDecayRows(decay: {
  dueAmount: number
  firstDecayAmount: number
  firstDecayMonths: number
  closestDecayAmount: number
  closestDecayRate: number
}): DecayRow[] {
  return [
    { id: 'due', tagTone: 'ok', amount: decay.dueAmount, muted: decay.dueAmount === 0 },
    {
      id: 'first',
      tagTone: 'ok',
      amount: decay.firstDecayAmount,
      firstDecayMonths: decay.firstDecayMonths,
    },
    {
      id: 'closest',
      tagTone: 'warn',
      amount: decay.closestDecayAmount,
      closestDecayRate: decay.closestDecayRate,
    },
  ]
}

export default async function ShahamhamBalancePage() {
  const { account } = await getCurrentUser()
  if (account.role !== 'org_admin') return <UnauthorizedDialog />

  const orgId = account.org?.organizationId
  const [{ data: office }, { data: details }, teamRes] = await Promise.all([
    workspaceServerApi.getOffice('organization'),
    workspaceServerApi.getShahamhamDetails(),
    orgId ? orNull(workspaceServerApi.getTeam(orgId)) : null,
  ])

  const bal = office?.balance

  return (
    <ShahamhamView
      organization={office?.organization?.name ?? ''}
      balance={Number(bal?.spendableAmount ?? 0)}
      earnedThisMonth={Number(bal?.monthlyEarnings ?? 0)}
      totalEarned={Number(bal?.lifetimeEarnings ?? 0)}
      exchangesThisMonth={office?.exchange?.operations ?? 0}
      lastTransaction={details?.lastTransaction ?? null}
      joinedAt={details?.joinedAt ?? null}
      chartEntries={details?.monthly ? toChartEntries(details.monthly) : []}
      decayRows={details?.decay ? toDecayRows(details.decay) : []}
      activityMembers={teamRes ? toActivityMembers(teamRes.data.items) : []}
    />
  )
}
