import 'server-only'

import { serverRequest } from '@/services/http/server'
import type { QueryParams } from '@/services/http/request'
import type { ExchangeDetail, ExchangeListPage } from './types'

const PREFIX = '/api/v1/exchanges'

export const exchangesServerApi = {
  mine: (query?: QueryParams) => serverRequest<ExchangeListPage>(`${PREFIX}/mine`, { query }),

  detail: (id: string) =>
    serverRequest<{ data: ExchangeDetail }>(`${PREFIX}/${encodeURIComponent(id)}`),
}
