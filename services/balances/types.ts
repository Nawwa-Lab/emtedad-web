export type Balance = {
  postedBalance: number | null
  creditLimit: number | null
  availableCredit: number | null
  frozen: boolean
  reservedAmount: number | null
  spendableAmount: number | null
  lifetimeEarnings: number | null
  monthlyEarnings: number | null
  deliveredHours: number | null
  monthlyAllowance: {
    used: number
    limit: number
    remaining: number
  } | null
  upcomingDecay: {
    eligibleEarnings: number
    projectedDeduction: number
    eligibilityDate: string
  } | null
}

export type FinancialHistoryEntry = {
  transactionId: string | null
  type: string | null
  amount: number | null
  counterpartyId: string | null
  relatedExchangeId: string | null
  description: string | null
  createdAt: string | null
}

export type FinancialHistoryPage = {
  data: FinancialHistoryEntry[]
  total: number
  page: number
  limit: number
}

export type BalanceCaps = {
  earnCap: number | null
  spendCap: number | null
}

export type CreditStatus = {
  creditLimit: number
  usedCredit: number
  availableCredit: number
}

export type DecayInfo = {
  eligibleEarnings: number
  projectedDeduction: number
  eligibilityDate: string | null
  entries: { amount: number; earnedAt: string; decayAt: string }[]
}

export type Multiplier = {
  current: number
  history: { value: number; effectiveFrom: string; effectiveTo: string | null }[]
}

export type TransferInput = {
  clientTransferId: string
  fromEntityId: string
  toEntityId: string
  amount: number
  relatedExchangeId?: string
  originatingUserId?: string
  originatingOrgId?: string
}

export type LockDepositInput = {
  entityId: string
  amount: number
  relatedDisputeId: string
}
