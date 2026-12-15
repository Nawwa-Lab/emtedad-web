import { toHistoryGroups } from '@/services/khalli'
import { khalliServerApi } from '@/services/khalli/server'
import { getLocale } from 'next-intl/server'
import { HistoryView } from './view'

export default async function HistoryPage() {
  const [locale, history] = await Promise.all([getLocale(), khalliServerApi.history({ limit: 50 })])
  const { groups, stats } = toHistoryGroups(history, locale)

  return <HistoryView groups={groups} stats={stats} />
}
