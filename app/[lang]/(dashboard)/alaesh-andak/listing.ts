import { type AlaeshMarket, type AlaeshRequestCardData } from '@/components/AlaeshRequestCard'
import { formatRelativeDate } from '@/lib/utils'
import type {
  AlaeshCreateListingInput,
  AlaeshListing,
  AlaeshListingDetail,
  AlaeshUpdateListingInput,
} from '@/services/alaesh'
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
    exchangeId: listing.transaction?.exchangeId ?? null,
  }
}

export function toDateInput(value: string | null) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

function buildListingInput(values: AlaeshRequestFormValues) {
  const fixed = values.timeframeMode === 'fixed'
  const requestedFrom = fixed ? toDateInput(values.timeframeFrom) : ''
  const requestedUntil = fixed ? toDateInput(values.timeframeTo) : ''
  const human = values.kind === 'human'

  return {
    title: values.title,
    description: values.description,
    category: values.category,
    requestType: human ? ('human_service' as const) : ('material_resource' as const),
    marketplaceType: values.market === 'namliya' ? ('namlya' as const) : ('khalli_khales' as const),
    audience: values.market === 'namliya' ? ('network' as const) : ('community' as const),
    ...(human ? { expectedHours: values.hours, hourlyRate: values.rate } : {}),
    offeredValue: calculateRequestValue(
      human ? 'human' : 'resource',
      values.hours,
      values.rate,
      values.resourceValue,
    ),
    requestedFrom: requestedFrom ? `${requestedFrom}T00:00:00.000Z` : null,
    requestedUntil: requestedUntil ? `${requestedUntil}T00:00:00.000Z` : null,
  }
}

export function toAlaeshListingInput(values: AlaeshRequestFormValues): AlaeshCreateListingInput {
  const { requestedFrom, requestedUntil, ...input } = buildListingInput(values)

  return {
    ...input,
    ...(requestedFrom && { requestedFrom }),
    ...(requestedUntil && { requestedUntil }),
  }
}

export function toAlaeshUpdateInput(values: AlaeshRequestFormValues): AlaeshUpdateListingInput {
  return buildListingInput(values)
}

export function toAlaeshFormValues(listing: AlaeshListingDetail): AlaeshRequestFormValues {
  const kind: AlaeshRequestFormValues['kind'] =
    listing.requestType === 'material_resource' ||
    (!listing.requestType && listing.category === 'material_resource')
      ? 'resource'
      : 'human'
  const from = toDateInput(listing.requestedFrom)
  const until = toDateInput(listing.requestedUntil)
  const hours = listing.expectedHours ?? 8
  const rate = listing.hourlyRate ?? 5

  return {
    kind,
    title: listing.title,
    description: listing.description ?? '',
    category: listing.category,
    market: listing.market === 'namlya' ? 'namliya' : 'khalis',
    timeframeMode: from && until ? 'fixed' : 'open',
    timeframeFrom: from,
    timeframeTo: until,
    hours,
    rate,
    resourceValue: kind === 'resource' ? Number(listing.offeredValue ?? 0) : 20,
  }
}
