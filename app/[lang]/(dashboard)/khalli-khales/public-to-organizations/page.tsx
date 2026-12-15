import { getLocale, getTranslations } from 'next-intl/server'
import CirclesIcon from '@/icons/circles.svg'
import { OrgContextGuard } from '@/components/OrgContextGuard'
import { khalliServerApi } from '@/services/khalli/server'
import { toKhalliOfferCard, type KhalliOfferCardLabels } from '@/services/khalli'
import { OfferListView } from '../offer-list-view'

export default async function PublicToOrganizationsPage() {
  const [locale, t, tGlobal, tCard, page] = await Promise.all([
    getLocale(),
    getTranslations('khalliKhalesPublicToOrganizations'),
    getTranslations('global'),
    getTranslations('khalliOfferCard'),
    khalliServerApi.offers({ direction: 'public-to-org', limit: 50 }),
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

  const offers = page.data.items.map((o) => toKhalliOfferCard(o, locale, currency, labels))

  return (
    <OrgContextGuard>
      <OfferListView
        offers={offers}
        totalCount={offers.length}
        icon={CirclesIcon}
        ns="khalliKhalesPublicToOrganizations"
        actions={[{ label: t('actionRequest'), variant: 'primary' }]}
      />
    </OrgContextGuard>
  )
}
