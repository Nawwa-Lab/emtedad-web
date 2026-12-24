import 'server-only'

import { agreementsServerApi } from '@/services/agreements/server'
import { exchangesServerApi } from '@/services/exchanges/server'
import { unstable_rethrow } from 'next/navigation'
import { cache } from 'react'

export const getExchangeData = cache(async (id: string) => {
  try {
    const [ex, ag] = await Promise.all([
      exchangesServerApi.detail(id),
      agreementsServerApi.detail(id),
    ])
    return { exchange: ex.data, summary: ag.data.exchange, agreement: ag.data.agreement }
  } catch (error) {
    unstable_rethrow(error)
    return null
  }
})
