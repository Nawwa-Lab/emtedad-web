import { toActivityDetailView, type ActivityDetailLabels } from '@/services/khalli'
import { khalliServerApi } from '@/services/khalli/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { ActivityDetailPageView } from './view'

export default async function ActivityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [locale, tGlobal, tActivity, tCard, response] = await Promise.all([
    getLocale(),
    getTranslations('global'),
    getTranslations('khalliKhalesActivity'),
    getTranslations('khalliOfferCard'),
    khalliServerApi.offerDetail(id),
  ])

  const labels: ActivityDetailLabels = {
    seatPrice: tActivity('facts.price'),
    seats: tActivity('facts.seats'),
    date: tActivity('facts.date'),
    time: tActivity('facts.time'),
    place: tActivity('facts.place'),
    deadline: tActivity('facts.deadline'),
    available: tCard('available'),
    unavailable: tCard('unavailable'),
    free: tCard('free'),
    defaultCategory: tCard('defaultCategory'),
    currency: tGlobal('currency'),
  }

  const offer = toActivityDetailView(response.data, locale, labels)

  return <ActivityDetailPageView offer={offer} />
}
