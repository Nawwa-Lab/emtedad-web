import { request } from '@/services/http'
import type { LockDepositInput, TransferInput } from './types'

const PREFIX = '/api/v1/balances'

export const balancesApi = {
  transfer: (data: TransferInput) =>
    request<unknown>(`${PREFIX}/transfer`, { method: 'POST', body: data }),

  lockDeposit: (data: LockDepositInput) =>
    request<unknown>(`${PREFIX}/deposits/lock`, { method: 'POST', body: data }),

  unlockDeposit: (depositId: string) =>
    request<unknown>(`${PREFIX}/deposits/${encodeURIComponent(depositId)}/unlock`, {
      method: 'POST',
    }),
}
