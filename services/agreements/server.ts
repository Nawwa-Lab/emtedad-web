import 'server-only'

import { serverRequest } from '@/services/http/server'
import type { AgreementDetail } from './types'

export const agreementsServerApi = {
  detail: (exchangeId: string) =>
    serverRequest<{ data: AgreementDetail }>(
      `/api/v1/exchanges/${encodeURIComponent(exchangeId)}/agreement`,
    ),
}
