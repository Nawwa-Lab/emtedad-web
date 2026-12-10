import { getLocale } from 'next-intl/server'
import { namlyaServerApi } from '@/services/namlya/server'
import { toMyOffer, type NamlyaOfferKind, type OfferType } from '@/services/namlya'
import { getDictionary } from '@/i18n/dictionary/get-dictionary'
import NamliyaMyOffersView from './view'

export default async function NamliyaMyOffersPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>
}) {
  const locale = await getLocale()
  const dict = await getDictionary()
  const durationUnitLabels = dict.global.durationUnits
  const { kind: kindParam } = await searchParams
  const kind: NamlyaOfferKind =
    kindParam === 'material_resource' ? 'material_resource' : 'human_service'
  const type: OfferType = kind === 'material_resource' ? 'm' : 'h'

  const page = await namlyaServerApi.myOffers({ kind })
  const offers = page.data.items.map((offer) => toMyOffer(offer, locale, durationUnitLabels))

  return <NamliyaMyOffersView offers={offers} initialType={type} />
}
