import { getLocale } from 'next-intl/server'
import { namlyaServerApi } from '@/services/namlya/server'
import { toServiceOfferCard } from '@/services/namlya'
import { getDictionary } from '@/i18n/dictionary/get-dictionary'
import NamliyaServiceOffersView from './view'

export default async function NamliyaServiceOffersPage() {
  const locale = await getLocale()
  const dict = await getDictionary()
  const durationUnitLabels = dict.global.durationUnits
  const page = await namlyaServerApi.browse({ kind: 'human_service' })
  const cards = page.data.items.map((offer) => ({
    offerId: offer.offerId,
    initialSaved: offer.saved,
    ...toServiceOfferCard(offer, locale, durationUnitLabels),
  }))

  return <NamliyaServiceOffersView cards={cards} />
}
