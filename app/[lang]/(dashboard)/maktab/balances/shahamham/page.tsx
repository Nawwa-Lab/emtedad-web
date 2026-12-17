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
  const [officeRes, detailsRes] = await Promise.allSettled([
    workspaceServerApi.getOffice('organization'),
    workspaceServerApi.getShahamhamDetails(),
  ])

  const office = officeRes.status === 'fulfilled' ? officeRes.value.data : null
  const orgId = office?.organization?.organizationId
  const teamRes = orgId ? await workspaceServerApi.getTeam(orgId).catch(() => null) : null

  const bal = office?.balance
  const details = detailsRes.status === 'fulfilled' ? detailsRes.value.data : null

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
