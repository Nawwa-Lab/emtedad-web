import { getLocale } from 'next-intl/server'
import { namlyaServerApi } from '@/services/namlya/server'
import { toResourceOfferCard } from '@/services/namlya'
import { getDictionary } from '@/i18n/dictionary/get-dictionary'
import NamliyaResourceOffersView from './view'

export default async function NamliyaResourceOffersPage() {
  const locale = await getLocale()
  const dict = await getDictionary()
  const durationUnitLabels = dict.global.durationUnits
  const page = await namlyaServerApi.browse({ kind: 'material_resource' })
  const cards = page.data.items.map((offer) => ({
    offerId: offer.offerId,
    initialSaved: offer.saved,
    ...toResourceOfferCard(offer, locale, durationUnitLabels),
  }))

  return <NamliyaResourceOffersView cards={cards} />
}
