import { type AlaeshMarket, type AlaeshRequestCardData } from '@/components/AlaeshRequestCard'
import { formatRelativeDate } from '@/lib/utils'
import type { AlaeshCreateListingInput, AlaeshListing } from '@/services/alaesh'
import type { AlaeshRequestFormValues } from '@/types/schemas'
import { calculateRequestValue } from './data'

export function toAlaeshMarket(listing: AlaeshListing): AlaeshMarket {
  if (listing.market === 'namlya') return 'namliya'
  return listing.audience === 'community' ? 'public' : 'khalis'
}

export function formatListingTimeframe(listing: AlaeshListing, locale: string) {
  if (!listing.requestedFrom && !listing.requestedUntil) return undefined

  const formatter = new Intl.DateTimeFormat(locale.startsWith('ar') ? 'ar-EG' : 'en-US', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
  const from = listing.requestedFrom ? formatter.format(new Date(listing.requestedFrom)) : null
  const until = listing.requestedUntil ? formatter.format(new Date(listing.requestedUntil)) : null

  return from && until ? `${from} – ${until}` : (from ?? until ?? undefined)
}

export function formatListingCategory(listing: AlaeshListing, translate: (key: string) => string) {
  if (listing.category === 'material_resource') {
    return translate('create.kind.options.resource.title')
  }
  if (listing.category === 'human_service') {
    return translate('create.kind.options.human.title')
  }
  return listing.category
}

export function formatListingPublished(listing: AlaeshListing, locale: string) {
  return formatRelativeDate(listing.createdAt, { locale, now: new Date() })
}

export function toAlaeshCardData(
  listing: AlaeshListing,
  locale: string,
  labels: {
    category: string
    publishedLabel: string
    timeframeLabel?: string
  },
): AlaeshRequestCardData {
  return {
    id: listing.listingId,
    market: toAlaeshMarket(listing),
    badge: listing.rating?.badge ?? undefined,
    replies: listing.responseCount,
    value: Number(listing.offeredValue ?? 0),
    taxPercent: 14,
    state: listing.status === 'active' ? 'open' : listing.status,
    title: listing.title,
    description: listing.description ?? '',
    category: labels.category,
    providerName: listing.author?.name ?? '',
    publishedLabel: labels.publishedLabel,
    timeframeLabel: labels.timeframeLabel ?? '',
    timeframeShortLabel: labels.timeframeLabel ?? '',
    conversationId: listing.transaction?.conversationId ?? null,
  }
}

export function toDateInput(value: string | null) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

export function toAlaeshListingInput(values: AlaeshRequestFormValues): AlaeshCreateListingInput {
  const fixed = values.timeframeMode === 'fixed'
  const requestedFrom = fixed ? toDateInput(values.timeframeFrom) : ''
  const requestedUntil = fixed ? toDateInput(values.timeframeTo) : ''

  return {
    title: values.title,
    description: values.description,
    category: values.category,
    marketplaceType: values.market === 'namliya' ? 'namlya' : 'khalli_khales',
    audience: values.market === 'namliya' ? 'network' : 'community',
    offeredValue: calculateRequestValue(
      values.kind === 'human' ? 'human' : 'resource',
      values.hours,
      values.rate,
      values.resourceValue,
    ),
    ...(requestedFrom && { requestedFrom: `${requestedFrom}T00:00:00.000Z` }),
    ...(requestedUntil && { requestedUntil: `${requestedUntil}T00:00:00.000Z` }),
  }
}
