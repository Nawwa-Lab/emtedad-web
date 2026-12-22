import type { BalanceSummary } from './types'

export type PersonalBalance = ReturnType<typeof personalBalance>

/** Figures of the personal balance cards, derived from a personal account's ledger summary. */
export function personalBalance({
  spendableAmount,
  reservedAmount,
  monthlyAllowance,
}: Pick<BalanceSummary, 'spendableAmount' | 'reservedAmount' | 'monthlyAllowance'>) {
  const [current, ...upcoming] = monthlyAllowance ?? []
  const used = Number(current?.used ?? 0)
  const remaining = Number(current?.remaining ?? 0)
  return {
    spendable: Number(spendableAmount),
    reserved: Number(reservedAmount),
    allowance: used + remaining,
    used,
    remaining,
    advance: upcoming.reduce((sum, month) => sum + Number(month.used), 0),
  }
}
