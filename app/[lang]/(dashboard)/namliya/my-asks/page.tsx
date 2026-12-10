import { getLocale } from 'next-intl/server'
import { namlyaServerApi } from '@/services/namlya/server'
import { toAskCard } from '@/services/namlya'
import { MyAsksView } from './view'

export default async function NamliyaMyAsksPage() {
  const [locale, page] = await Promise.all([getLocale(), namlyaServerApi.myAsks()])
  const asks = page.data.items.map((a) => toAskCard(a, locale))

  return <MyAsksView asks={asks} />
}
