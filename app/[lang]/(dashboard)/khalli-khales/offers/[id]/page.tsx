import { toOfferDetailView, type OfferDetailLabels } from '@/services/khalli'
import { khalliServerApi } from '@/services/khalli/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { OfferDetailPageView } from './view'

export default async function OfferDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [locale, tGlobal, tOffer, tCard, response] = await Promise.all([
    getLocale(),
    getTranslations('global'),
    getTranslations('khalliKhalesOffer'),
    getTranslations('khalliOfferCard'),
    khalliServerApi.offerDetail(id),
  ])

  const labels: OfferDetailLabels = {
    value: tOffer('facts.value'),
    hours: tOffer('facts.hours'),
    hourlyRate: tOffer('facts.hourlyRate'),
    availability: tOffer('facts.availability'),
    delivery: tOffer('facts.delivery'),
    category: tOffer('facts.category'),
    available: tCard('available'),
    unavailable: tCard('unavailable'),
    free: tCard('free'),
    defaultCategory: tCard('defaultCategory'),
    currency: tGlobal('currency'),
    durationUnits: {
      hours: tGlobal('durationUnits.hours'),
      days: tGlobal('durationUnits.days'),
      sessions: tGlobal('durationUnits.sessions'),
    },
  }

  const offer = toOfferDetailView(response.data, locale, labels)

  return <OfferDetailPageView offer={offer} />
}
