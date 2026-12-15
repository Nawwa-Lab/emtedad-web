import { toMyOfferCard, type MyOfferCardLabels } from '@/services/khalli'
import { khalliServerApi } from '@/services/khalli/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { MyOffersWrapper } from './wrapper'

export default async function MyOffersPage() {
  const [locale, tGlobal, tCard, tMyCard, page] = await Promise.all([
    getLocale(),
    getTranslations('global'),
    getTranslations('khalliOfferCard'),
    getTranslations('myOfferCard'),
    khalliServerApi.myOffers({ limit: 50, status: 'active' }),
  ])

  const currency = tGlobal('currency')
  const labels: MyOfferCardLabels = {
    value: tCard('value'),
    seats: tCard('seats'),
    duration: tCard('duration'),
    availability: tCard('availability'),
    available: tCard('available'),
    unavailable: tCard('unavailable'),
    market: tCard('market'),
    close: tCard('close'),
    free: tCard('free'),
    defaultCategory: tCard('defaultCategory'),
    durationUnits: {
      hours: tGlobal('durationUnits.hours'),
      days: tGlobal('durationUnits.days'),
      sessions: tGlobal('durationUnits.sessions'),
    },
    registeredOf: tMyCard('registeredOf'),
    seatsFull: tMyCard('seatsFull'),
    seatsLeft: tMyCard('seatsLeft'),
    waitlist: tMyCard('waitlist'),
    registrationClosed: tMyCard('registrationClosed'),
    pendingRequests: tMyCard('pendingRequests'),
    activeExchanges: tMyCard('activeExchanges'),
    completedExchanges: tMyCard('completedExchanges'),
    noActivity: tMyCard('noActivity'),
  }

  const orgOffers = page.data.items.map((o) => toMyOfferCard(o, locale, currency, labels, true))
  const communityOffers = page.data.items.map((o) =>
    toMyOfferCard(o, locale, currency, labels, false),
  )

  return <MyOffersWrapper orgOffers={orgOffers} communityOffers={communityOffers} />
}
