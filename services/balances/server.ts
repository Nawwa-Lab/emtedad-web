import 'server-only'

import { serverRequest } from '@/services/http/server'
import type { QueryParams } from '@/services/http/request'
import type {
  Balance,
  BalanceCaps,
  CreditStatus,
  DecayInfo,
  FinancialHistoryPage,
  Multiplier,
} from './types'

const PREFIX = '/api/v1/balances'

export const balancesServerApi = {
  get: (entityId: string) => serverRequest<Balance>(`${PREFIX}/${encodeURIComponent(entityId)}`),

  caps: (entityId: string) =>
    serverRequest<BalanceCaps>(`${PREFIX}/${encodeURIComponent(entityId)}/caps`),

  creditStatus: (entityId: string) =>
    serverRequest<CreditStatus>(`${PREFIX}/${encodeURIComponent(entityId)}/credit-status`),

  decay: (entityId: string) =>
    serverRequest<DecayInfo>(`${PREFIX}/${encodeURIComponent(entityId)}/decay`),

  history: (entityId: string, query?: QueryParams) =>
    serverRequest<FinancialHistoryPage>(`${PREFIX}/${encodeURIComponent(entityId)}/history`, {
      query,
    }),

  multiplier: (entityId: string) =>
    serverRequest<Multiplier>(`${PREFIX}/${encodeURIComponent(entityId)}/multiplier`),
}
