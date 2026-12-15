import { toKhalliOfferCard, type KhalliOfferCardLabels, type KhalliOffer } from '@/services/khalli'
import { khalliServerApi } from '@/services/khalli/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { BrowseView } from './view'

export default async function KhalliKhalesBrowsePage() {
  const [locale, tGlobal, tCard, overview] = await Promise.all([
    getLocale(),
    getTranslations('global'),
    getTranslations('khalliOfferCard'),
    khalliServerApi.overview(),
  ])

  const currency = tGlobal('currency')
  const labels: KhalliOfferCardLabels = {
    free: tCard('free'),
    defaultCategory: tCard('defaultCategory'),
    value: tCard('value'),
    seats: tCard('seats'),
    seatsFull: tCard('seatsFull'),
    seatsAvailable: tCard('seatsAvailable'),
    duration: tCard('duration'),
    availability: tCard('availability'),
    available: tCard('available'),
    unavailable: tCard('unavailable'),
    market: tCard('market'),
    whatYouGet: tCard('whatYouGet'),
    request: tCard('request'),
    save: tCard('save'),
    close: tCard('close'),
    durationUnits: {
      hours: tGlobal('durationUnits.hours'),
      days: tGlobal('durationUnits.days'),
      sessions: tGlobal('durationUnits.sessions'),
    },
  }

  const groups = overview.data?.groups
  const toCards = (items: KhalliOffer[]) =>
    items.map((o) => toKhalliOfferCard(o, locale, currency, labels))

  const g1 = groups?.['public-to-org']
  const g2 = groups?.['public-to-member']
  const g3 = groups?.['org-to-public']

  return (
    <BrowseView
      publicToOrganizations={g1 ? toCards(g1.items) : null}
      publicToMembers={g2 ? toCards(g2.items) : null}
      giftShop={g3 ? toCards(g3.items) : null}
    />
  )
}
