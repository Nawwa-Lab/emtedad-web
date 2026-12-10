import { getLocale } from 'next-intl/server'
import { namlyaServerApi } from '@/services/namlya/server'
import { toDraftCard } from '@/services/namlya'
import { getDictionary } from '@/i18n/dictionary/get-dictionary'
import DraftsView from './view'

export default async function DraftsPage() {
  const [locale, dict, page] = await Promise.all([
    getLocale(),
    getDictionary(),
    namlyaServerApi.drafts(),
  ])
  const durationUnitLabels = dict.global.durationUnits
  const cardContent = page.data.items.map((draft) => toDraftCard(draft, locale, durationUnitLabels))

  return <DraftsView cardContent={cardContent} />
}
