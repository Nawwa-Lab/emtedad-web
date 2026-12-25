import type { ServiceDetail } from '@/components/CardDetail'
import type { ExchangeStatus } from '@/services/exchanges/types'
import { DISPLAY_TIME_ZONE, formatNumber } from '@/lib/utils'
import type { ReactNode } from 'react'

export type DurationUnitLabels = Partial<Record<'hours' | 'days' | 'sessions', string>>

function formatDuration(
  duration: number,
  unit: string | null,
  locale: string,
  labels?: DurationUnitLabels,
): string {
  const key = (unit ?? '').toLowerCase() as 'hours' | 'days' | 'sessions'
  const unitLabel = labels?.[key] ?? unit ?? ''
  return `${formatNumber(duration, { locale })} ${unitLabel}`.trim()
}

export type NamlyaOfferKind = 'human_service' | 'material_resource'
export type NamlyaOfferStatus = 'active' | 'unpublished'
export type NamlyaDraftStatus = 'pending' | 'approved' | 'rejected'
export type NamlyaMarket = 'namlya'
export type NamlyaDisplayType = 'organization' | 'user'
export type NamlyaBadge = 'basic' | 'pro' | 'elite' | null

export type NamlyaDisplay = {
  id: string
  type: NamlyaDisplayType
  name: string
  imageUrl: string | null
  headline?: string | null
  city?: string | null
} | null

export type NamlyaRating = {
  subjectId: string
  subjectType: NamlyaDisplayType
  context: 'namlya'
  status: 'rated' | 'unrated'
  badge: NamlyaBadge
} | null

export type NamlyaImage = { imageId: string; url: string; position: number }
export type NamlyaTag = { tagId: string; name: string }

export type ProfilePreviewOffer = {
  offerId: string
  title: string
  description: string | null
  kind: NamlyaOfferKind
  market: string
  providerId: string
  assignedWorkerId: string | null
  publishedAt: string
  shahamhamValue: number | null
  duration: number | null
  durationMode: string | null
  durationUnit: string | null
  images: NamlyaImage[]
  tags: NamlyaTag[]
}

export type ProfilePreviewGroup = {
  items: ProfilePreviewOffer[]
  total: number
}

export type ProfilePreviewsResponse = {
  memberOffers: ProfilePreviewGroup | null
  humanServices: ProfilePreviewGroup
  materialResources: ProfilePreviewGroup | null
}

export type NamlyaActivity = {
  offerId: string
  pendingRequests: number
  activeExchanges: number
  completedExchanges: number
  assignments: Array<{ exchangeId: string; assignedWorkerId: string | null; status: string }>
} | null

export type NamlyaOffer = {
  offerId: string
  images: NamlyaImage[]
  tags: NamlyaTag[]
  title: string
  description: string | null
  kind: NamlyaOfferKind
  market: NamlyaMarket
  status: NamlyaOfferStatus
  shahamhamValue: number | null
  pricingMode: string | null
  duration: number | null
  durationMode: string | null
  durationUnit: string | null
  hasExternalVat14Percent: boolean
  startsAt: string | null
  endsAt: string | null
  cashDepositEgp: number | null
  supervision: { hours: number; hourlyRate: number; shahamhamValue?: number } | null
  assignedWorkerId: string | null
  saved: boolean
  provider: NamlyaDisplay
  assignedWorker: NamlyaDisplay
  assignedWorkerRating: NamlyaRating
  rating: NamlyaRating
  activity: NamlyaActivity
}

export type NamlyaDraftAction = 'edit' | 'submit' | 'delete' | 'approve' | 'reject'

export type NamlyaDraft = {
  draftId: string
  revision: number
  actions: NamlyaDraftAction[]
  images: NamlyaImage[]
  tags: NamlyaTag[]
  title: string
  kind: string
  author: NamlyaDisplay
  status: NamlyaDraftStatus
  shahamhamValue: number | null
  duration: number | null
  durationMode: string | null
  durationUnit: string | null
  rejectionReason: string | null
  createdAt: string
}

export type NamlyaPage<T> = {
  data: { items: T[]; page: { hasMore: boolean; nextCursor: string | null } }
  unavailable?: Record<string, string>
}

export type NamlyaBrowsePage = NamlyaPage<NamlyaOffer> & {
  data: NamlyaPage<NamlyaOffer>['data'] & {
    totals?: { humanServices: number; materialResources: number }
  }
}

export type NamlyaOfferDetail = {
  data: NamlyaOffer & { canEdit: boolean }
  unavailable?: Record<string, string>
}

export type NamlyaDraftDetailResponse = {
  draftId: string
  title: string
  description: string | null
  category: NamlyaOfferKind
  marketplaceType: string
  status: NamlyaDraftStatus
  revision: number
  shahamhamValue: number | null
  duration: number | null
  durationMode: string | null
  durationUnit: string | null
  hasExternalVat14Percent: boolean
  pricingMode: string
  hours: number | null
  hourlyRate: number | null
  startsAt: string | null
  endsAt: string | null
  providerId: string
  authorId: string
  images: NamlyaImage[]
  tags: NamlyaTag[]
  rejectionReason: string | null
  publishedOfferId: string | null
  createdAt: string
  updatedAt: string
  canEdit: boolean
}

export type NamlyaListQuery = {
  limit?: number
  cursor?: string
  kind?: NamlyaOfferKind
  q?: string
  status?: NamlyaOfferStatus
}

export type NamlyaDraftQuery = { limit?: number; cursor?: string; status?: NamlyaDraftStatus }

// My asks (requests I sent)

export type NamlyaRequestStatus = ExchangeStatus

export type NamlyaAskListing = {
  title: string
  kind: NamlyaOfferKind
  shahamhamValue: number | null
  pricingMode?: string | null
} | null

export type NamlyaAsk = {
  exchangeId: string
  offerId: string | null
  status: ExchangeStatus
  pricingMode?: string | null
  shahamhamValue?: number | null
  createdAt: string
  provider: NamlyaDisplay
  requester: NamlyaDisplay
  rating: NamlyaRating
  listing: NamlyaAskListing
}

export type NamlyaAskQuery = {
  limit?: number
  cursor?: string
  status?: ExchangeStatus
}

export type NamlyaAskPage = NamlyaPage<NamlyaAsk>

export type NamlyaCreateOfferInput = {
  title: string
  description?: string
  category: NamlyaOfferKind
  marketplaceType: 'namlya'
  shahamhamValue?: number
  pricingMode?: 'paid' | 'free'
  audience?: 'org' | 'member' | 'public'
  assignedWorkerId?: string | null
  hours?: number | null
  hourlyRate?: number | null
  durationMode?: 'open' | 'fixed'
  durationUnit?: 'hours' | 'days' | 'sessions'
  duration?: number | null
  startsAt?: string | null
  endsAt?: string | null
  scheduleText?: string | null
  cashDepositEgp?: number | null
  hasExternalVat14Percent?: boolean
  supervision?: { hours: number; hourlyRate: number; shahamhamValue?: number } | null
  imageIds?: string[]
  tags?: string[]
}

// ── View models and mappers (used by the namliya pages) ─────────────────────

// Browse cards

export type ServiceOfferCard = {
  categoryId: string
  category: string
  title: string
  desc: string
  providerName: string
  providerRate: NamlyaBadge
  price: string
  detail: ServiceDetail
}

export type ResourceOfferCard = ServiceOfferCard

function cardDetail(
  offer: NamlyaOffer,
  locale: string,
  kindLabel: string,
  availabilityLabel: string,
  availabilityFallback: string,
  durationUnitLabels?: DurationUnitLabels,
): ServiceDetail {
  const ar = locale === 'ar'
  const currency = ar ? 'شهمهم' : 'SHM'
  const rawValue = offer.shahamhamValue ?? 0
  const isFree = rawValue === 0
  const price = isFree ? (ar ? 'مجانًا' : 'Free') : formatNumber(rawValue, { locale })
  const providerName = offer.provider?.name ?? '—'

  return {
    type: `${offer.tags[0]?.name ?? ''} · ${kindLabel}`.trim(),
    title: offer.title,
    desc: offer.description ?? '',
    cards: {
      firstCard: { title: ar ? 'القيمة' : 'Value', price, currency: isFree ? '' : currency },
      restCards: [
        {
          header: availabilityLabel,
          description:
            offer.duration != null
              ? formatDuration(offer.duration, offer.durationUnit, locale, durationUnitLabels)
              : availabilityFallback,
        },
        {
          header: ar ? 'الحالة' : 'Status',
          description:
            offer.status === 'active'
              ? ar
                ? 'منشور'
                : 'Published'
              : ar
                ? 'غير منشور'
                : 'Unpublished',
        },
      ],
    },
    info: ar ? 'التصنيفات' : 'Tags',
    data: offer.tags.map((tag) => tag.name),
    providerName,
    providerRate: offer.rating?.badge ?? null,
    request: ar ? 'اطلب الخدمة' : 'Request',
    save: ar ? 'احفظ في المحفوظات' : 'Save',
    close: ar ? 'اقفل' : 'Close',
  }
}

export function toServiceOfferCard(
  offer: NamlyaOffer,
  locale = 'ar',
  durationUnitLabels?: DurationUnitLabels,
): ServiceOfferCard {
  const ar = locale === 'ar'
  return {
    categoryId: offer.offerId,
    category: offer.tags[0]?.name ?? (ar ? 'خدمة بشرية' : 'Service'),
    title: offer.title,
    desc: offer.description ?? '',
    providerName: offer.provider?.name ?? '—',
    providerRate: offer.rating?.badge ?? null,
    price:
      offer.shahamhamValue != null
        ? formatNumber(offer.shahamhamValue, { locale })
        : formatNumber(0, { locale }),
    detail: cardDetail(
      offer,
      locale,
      ar ? 'خدمة بشرية' : 'Human Service',
      ar ? 'الإتاحة' : 'Availability',
      ar ? 'متاح أي مدة' : 'Flexible',
      durationUnitLabels,
    ),
  }
}

export function toResourceOfferCard(
  offer: NamlyaOffer,
  locale = 'ar',
  durationUnitLabels?: DurationUnitLabels,
): ResourceOfferCard {
  const ar = locale === 'ar'
  return {
    ...toServiceOfferCard(offer, locale, durationUnitLabels),
    category: offer.tags[0]?.name ?? (ar ? 'مورد مادي' : 'Resource'),
    detail: cardDetail(
      offer,
      locale,
      ar ? 'مورد مادي' : 'Material Resource',
      ar ? 'الإتاحة' : 'Availability',
      ar ? 'حسب التوفر' : 'By availability',
      durationUnitLabels,
    ),
  }
}

// My offers

export type OfferType = 'h' | 'm'
export type OfferStatus = 'none' | 'ask' | 'doing' | 'done'

export interface OfferInfo {
  key: string
  values?: Array<{ text: string; bold?: boolean }>
  custom?: ReactNode
}

export interface Offer {
  id: string
  exchangeId: string | null
  type: OfferType
  status: OfferStatus
  categoryKey: string
  category: string
  title: string
  desc: string
  price: string
  info: OfferInfo[]
  details?: {
    value?: string
    availability?: string
    due?: string
    insurance?: string
    status?: string
    secondFact?: { header: string; description: string }
    thirdFact?: { header: string; description: string }
    listTitle?: string
    items?: string[]
    whatYouGet?: string[]
    whatTheyAsked?: string[]
    whatsLeft?: string[]
    org?: { name: string; initials: string; seal?: boolean }
  }
  actions: Array<{ key: string; variant?: 'primary' | 'outline' | 'destructive' }>
}

function bucketFor(offer: NamlyaOffer): OfferStatus {
  if (offer.status === 'unpublished') return 'none'
  const a = offer.activity
  if (a && a.completedExchanges > 0) return 'done'
  if (a && a.activeExchanges > 0) return 'doing'
  if (a && a.pendingRequests > 0) return 'ask'
  return 'none'
}

function actionsFor(bucket: OfferStatus): Offer['actions'] {
  switch (bucket) {
    case 'none':
      return [
        { key: 'edit', variant: 'outline' },
        { key: 'stopPublishing', variant: 'outline' },
        { key: 'delete', variant: 'destructive' },
      ]
    case 'ask':
      return [
        { key: 'accept', variant: 'primary' },
        { key: 'reject', variant: 'destructive' },
        { key: 'openChat', variant: 'outline' },
      ]
    case 'doing':
      return [
        { key: 'markDone', variant: 'primary' },
        { key: 'openChat', variant: 'outline' },
      ]
    case 'done':
      return [
        { key: 'rateExperience', variant: 'primary' },
        { key: 'viewAgreement', variant: 'outline' },
      ]
  }
}

export function toMyOffer(
  offer: NamlyaOffer,
  locale = 'ar',
  durationUnitLabels?: DurationUnitLabels,
): Offer {
  const ar = locale === 'ar'
  const type: OfferType = offer.kind === 'material_resource' ? 'm' : 'h'
  const bucket = bucketFor(offer)
  const providerInitial = Array.from(offer.provider?.name ?? '').at(0) ?? '·'
  const currency = ar ? 'شهمهم' : 'SHM'

  const availabilityText =
    offer.duration != null
      ? formatDuration(offer.duration, offer.durationUnit, locale, durationUnitLabels)
      : type === 'h'
        ? ar
          ? 'متاح أي مدة'
          : 'Flexible'
        : ar
          ? 'حسب التوفر'
          : 'By availability'

  const statusText =
    bucket === 'none'
      ? ar
        ? 'منشور بلا طلبات'
        : 'Published · no requests'
      : bucket === 'ask'
        ? ar
          ? 'بانتظار قراركم'
          : 'Awaiting your decision'
        : bucket === 'doing'
          ? ar
            ? 'بيحصل'
            : 'In progress'
          : ar
            ? 'تم'
            : 'Done'

  const info: OfferInfo[] = []
  const activity = offer.activity
  const workerName = offer.assignedWorker?.name
  const dateFmt = (iso: string | null) => {
    if (!iso) return ''
    try {
      return new Date(iso).toLocaleDateString(ar ? 'ar-EG' : 'en-US', {
        day: 'numeric',
        month: 'long',
        timeZone: DISPLAY_TIME_ZONE,
      })
    } catch {
      return ''
    }
  }
  const datesRange =
    offer.startsAt && offer.endsAt
      ? `${dateFmt(offer.startsAt)} — ${dateFmt(offer.endsAt)}`
      : offer.startsAt
        ? dateFmt(offer.startsAt)
        : offer.endsAt
          ? dateFmt(offer.endsAt)
          : ''

  if (bucket === 'none') {
    const completed = activity?.completedExchanges ?? 0
    if (completed > 0) {
      info.push({
        key: 'visitsSaved',
        values: [
          { text: formatNumber(completed, { locale }), bold: true },
          { text: ar ? 'تبادلات مكتملة' : 'completed exchanges' },
        ],
      })
    }
    if (workerName) {
      info.push({ key: 'responsibleMember', values: [{ text: workerName }] })
    }
  } else if (bucket === 'ask') {
    const pending = activity?.pendingRequests ?? 0
    if (pending > 0) {
      info.push({
        key: 'monthlyLimitAfterAccept',
        values: [
          {
            text: ar
              ? `${formatNumber(pending, { locale })} طلب بانتظار قراركم`
              : `${pending} pending request${pending > 1 ? 's' : ''}`,
            bold: true,
          },
        ],
      })
    }
    if (datesRange) {
      info.push({ key: 'requiredDates', values: [{ text: datesRange }] })
    }
    if (workerName) {
      info.push({ key: 'suggestedMember', values: [{ text: workerName }] })
    }
  } else if (bucket === 'doing') {
    if (workerName) {
      info.push({ key: 'assignedMember', values: [{ text: workerName }] })
    }
    if (offer.endsAt) {
      info.push({
        key: 'delivery',
        values: [{ text: dateFmt(offer.endsAt), bold: true }],
      })
    }
  } else if (bucket === 'done') {
    if (workerName) {
      info.push({ key: 'with', values: [{ text: workerName }] })
    }
    if (offer.shahamhamValue != null) {
      info.push({
        key: 'closed',
        values: [
          {
            text: ar
              ? `· اتحوّلت ${formatNumber(offer.shahamhamValue, { locale })} ${currency}`
              : `· ${formatNumber(offer.shahamhamValue, { locale })} ${currency} transferred`,
            bold: true,
          },
        ],
      })
    }
    info.push({ key: offer.rating?.badge ? 'ratedBy' : 'notRatedYet', values: [] })
  }

  const listItems = offer.tags.map((tag) => tag.name)
  const listKey: 'items' | 'whatTheyAsked' | 'whatsLeft' =
    bucket === 'ask' ? 'whatTheyAsked' : bucket === 'doing' ? 'whatsLeft' : 'items'

  return {
    id: offer.offerId,
    exchangeId:
      offer.activity?.assignments.find((a) =>
        bucket === 'ask' ? a.status === 'pending' : a.status !== 'cancelled',
      )?.exchangeId ??
      offer.activity?.assignments[0]?.exchangeId ??
      null,
    type,
    status: bucket,
    categoryKey: offer.tags[0]?.name ?? '',
    category: offer.tags[0]?.name ?? (ar ? 'نَملية' : 'Namlya'),
    title: offer.title,
    desc: offer.description ?? '',
    price: offer.shahamhamValue != null ? formatNumber(offer.shahamhamValue, { locale }) : '٠',
    info,
    details: {
      value:
        offer.shahamhamValue != null
          ? `${formatNumber(offer.shahamhamValue, { locale })} ${currency}`
          : undefined,
      availability: availabilityText,
      status: statusText,
      secondFact: { header: ar ? 'الإتاحة' : 'Availability', description: availabilityText },
      thirdFact: { header: ar ? 'الحالة' : 'Status', description: statusText },
      [listKey]: listItems.length > 0 ? listItems : undefined,
      org: offer.provider
        ? { name: offer.provider.name, initials: providerInitial, seal: !!offer.rating?.badge }
        : undefined,
    },
    actions: actionsFor(bucket),
  }
}

// Drafts

export type DraftCard = {
  id: string
  revision: number
  actions: NamlyaDraftAction[]
  kind: string
  title: string
  category: string
  description: string
  cards: {
    firstCard: { title: string; name: string }
    restCards: Array<{ header: string; description: string; vatNote?: string }>
  }
}

const kindLabelAr: Record<string, string> = {
  human_service: 'خدمة بشرية',
  material_resource: 'مورد مادي',
}
const kindLabelEn: Record<string, string> = {
  human_service: 'Human Service',
  material_resource: 'Material Resource',
}

function durationText(
  draft: NamlyaDraft,
  locale: string,
  durationUnitLabels?: DurationUnitLabels,
): string {
  if (draft.duration == null) return locale === 'ar' ? 'مفتوحة' : 'Open'
  return formatDuration(draft.duration, draft.durationUnit, locale, durationUnitLabels)
}

export function toDraftCard(
  draft: NamlyaDraft,
  locale = 'ar',
  durationUnitLabels?: DurationUnitLabels,
): DraftCard {
  const ar = locale === 'ar'
  const map = ar ? kindLabelAr : kindLabelEn
  return {
    id: draft.draftId,
    revision: draft.revision,
    actions: draft.actions ?? [],
    kind: draft.kind,
    title: draft.title,
    category: draft.tags[0]?.name ?? map[draft.kind] ?? draft.kind,
    description: draft.rejectionReason ?? '',
    cards: {
      firstCard: {
        title: ar ? 'قدّمها' : 'Submitted by',
        name: draft.author?.name ?? '—',
      },
      restCards: [
        {
          header: ar ? 'من' : 'Duration',
          description: durationText(draft, locale, durationUnitLabels),
        },
        {
          header: ar ? 'القيمة المقترحة' : 'Proposed value',
          description:
            draft.shahamhamValue != null
              ? `${formatNumber(draft.shahamhamValue, { locale })} ${ar ? 'شهمهم' : 'SHM'}`
              : '—',
          vatNote: draft.shahamhamValue != null ? (ar ? '+ ١٤٪ ض.ق.م' : '+ 14% VAT') : undefined,
        },
      ],
    },
  }
}

// My asks view model

export type AskType = 'h' | 'm'
export type AskStatus = 'ask' | 'doing' | 'done'

export interface AskInfo {
  key: string
  values?: Array<{ text: string; bold?: boolean }>
}

export interface AskCard {
  id: string
  offerId: string
  exchangeId: string | null
  type: AskType
  status: AskStatus
  category: string
  title: string
  desc: string
  price: string
  info: AskInfo[]
  details?: {
    secondFact?: { header: string; description: string }
    thirdFact?: { header: string; description: string }
    listTitle?: string
    items?: string[]
    org?: { name: string; initials: string; seal?: boolean }
  }
  actions: Array<{ key: string; variant?: 'primary' | 'outline' | 'destructive' }>
}

function askBucket(ask: NamlyaAsk): AskStatus {
  if (ask.status === 'cancelled') return 'ask'
  if (ask.status === 'completed' || ask.status === 'released') return 'done'
  if (ask.status === 'in_progress' || ask.status === 'disputed') return 'doing'
  return 'ask'
}

function askActions(bucket: AskStatus): AskCard['actions'] {
  switch (bucket) {
    case 'ask':
      return [
        { key: 'openChat', variant: 'outline' },
        { key: 'withdraw', variant: 'destructive' },
      ]
    case 'doing':
      return [
        { key: 'markReceived', variant: 'primary' },
        { key: 'changeFollower', variant: 'outline' },
        { key: 'complain', variant: 'destructive' },
      ]
    case 'done':
      return [
        { key: 'rateExperience', variant: 'primary' },
        { key: 'viewAgreement', variant: 'outline' },
      ]
  }
}

export function toAskCard(ask: NamlyaAsk, locale = 'ar'): AskCard {
  const ar = locale === 'ar'
  const bucket = askBucket(ask)
  const type: AskType = ask.listing?.kind === 'material_resource' ? 'm' : 'h'
  const currency = ar ? 'شهمهم' : 'SHM'
  const providerName = ask.provider?.name ?? '—'
  const providerInitial = Array.from(providerName).at(0) ?? '·'
  const price =
    ask.listing?.shahamhamValue != null ? formatNumber(ask.listing.shahamhamValue, { locale }) : '٠'

  const info: AskInfo[] = []
  info.push({ key: 'with', values: [{ text: providerName }] })

  if (bucket === 'ask') {
    const dateFmt = (iso: string) => {
      try {
        return new Date(iso).toLocaleDateString(ar ? 'ar-EG' : 'en-US', {
          day: 'numeric',
          month: 'long',
          timeZone: DISPLAY_TIME_ZONE,
        })
      } catch {
        return ''
      }
    }
    info.push({
      key: 'sentAgo',
      values: [{ text: dateFmt(ask.createdAt) }],
    })
  } else if (bucket === 'doing') {
    const workerName = ask.requester?.name
    if (workerName) info.push({ key: 'ourMember', values: [{ text: workerName }] })
  } else if (bucket === 'done') {
    info.push({
      key: 'closed',
      values: [{ text: `${ar ? 'اتحوّلت' : 'Transferred'} ${price} ${currency}`, bold: true }],
    })
  }

  const statusText =
    bucket === 'ask'
      ? ar
        ? `بانتظار رد ${providerName}`
        : `Awaiting ${providerName}`
      : bucket === 'doing'
        ? ar
          ? 'بيحصل'
          : 'In progress'
        : ar
          ? 'حصل'
          : 'Done'

  return {
    id: ask.exchangeId,
    offerId: ask.offerId ?? '',
    exchangeId: ask.exchangeId,
    type,
    status: bucket,
    category: ask.listing?.title ?? (ar ? 'نَملية' : 'Namlya'),
    title: ask.listing?.title ?? '—',
    desc: '',
    price,
    info,
    details: {
      secondFact: { header: ar ? 'الحالة' : 'Status', description: statusText },
      thirdFact: {
        header: ar ? 'القيمة' : 'Value',
        description: `${price} ${currency}`,
      },
      org: { name: providerName, initials: providerInitial, seal: !!ask.rating?.badge },
    },
    actions: askActions(bucket),
  }
}

// Draft detail view

export type DraftDetailView = {
  category: string
  kindLabel: string
  title: string
  description: string
  status: NamlyaDraftStatus
  rejectionReason: string | null
  cards: {
    firstCard: { title: string; price: string; currency: string }
    restCards: Array<{ header: string; description: string }>
  }
  info: string
  data: string[]
  images: Array<{ src: string; alt: string }>
}

export function toDraftDetailView(
  draft: NamlyaDraftDetailResponse,
  locale = 'ar',
  durationUnitLabels?: DurationUnitLabels,
): DraftDetailView {
  const ar = locale === 'ar'
  const currency = ar ? 'شهمهم' : 'SHM'
  const isResource = draft.category === 'material_resource'

  return {
    category:
      draft.tags[0]?.name ??
      (isResource ? (ar ? 'مورد مادي' : 'Resource') : ar ? 'خدمة بشرية' : 'Service'),
    kindLabel: isResource
      ? ar
        ? 'مورد مادي'
        : 'Material Resource'
      : ar
        ? 'خدمة بشرية'
        : 'Human Service',
    title: draft.title,
    description: draft.description ?? '',
    status: draft.status,
    rejectionReason: draft.rejectionReason,
    cards: {
      firstCard: {
        title: ar ? 'القيمة' : 'Value',
        price: draft.shahamhamValue != null ? formatNumber(draft.shahamhamValue, { locale }) : '٠',
        currency,
      },
      restCards: [
        {
          header: ar ? 'الإتاحة' : 'Availability',
          description:
            draft.duration != null
              ? formatDuration(draft.duration, draft.durationUnit, locale, durationUnitLabels)
              : isResource
                ? ar
                  ? 'حسب التوفر'
                  : 'By availability'
                : ar
                  ? 'متاح أي مدة'
                  : 'Flexible',
        },
        {
          header: ar ? 'الحالة' : 'Status',
          description:
            draft.status === 'pending'
              ? ar
                ? 'قيد المراجعة'
                : 'Pending review'
              : draft.status === 'approved'
                ? ar
                  ? 'تم النشر'
                  : 'Published'
                : draft.status === 'rejected'
                  ? ar
                    ? 'مرفوض'
                    : 'Rejected'
                  : ar
                    ? 'مسودة'
                    : 'Draft',
        },
      ],
    },
    info: ar ? 'التصنيفات' : 'Tags',
    data: draft.tags.map((tag) => tag.name),
    images: draft.images
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((img) => ({ src: img.url, alt: draft.title })),
  }
}

// Detail views

type DisplayView = {
  id: string
  name: string
  initial: string
  role?: string
}

export type NamliyaServiceView = {
  category: string
  service: string
  title: string
  description: string
  cards: {
    firstCard: { title: string; price: string; currency: string }
    restCards: Array<{ header: string; description: string }>
  }
  info: string
  data: string[]
  info2: string
  data2: string[]
  provider: DisplayView | null
  assignedWorker: DisplayView | null
}

export type NamliyaResourceView = Omit<NamliyaServiceView, 'service' | 'info2' | 'data2'> & {
  resource: string
  images: Array<{ src: string; alt: string }>
  paymentNote: string | null
}

export function toServiceDetailView(
  offer: NamlyaOffer,
  locale = 'ar',
  durationUnitLabels?: DurationUnitLabels,
): NamliyaServiceView {
  const ar = locale === 'ar'
  const currency = ar ? 'شهمهم' : 'SHM'
  const providerInitial = Array.from(offer.provider?.name ?? '').at(0) ?? '·'
  const workerInitial = Array.from(offer.assignedWorker?.name ?? '').at(0) ?? '·'

  return {
    category: offer.tags[0]?.name ?? (ar ? 'نَملية' : 'Namlya'),
    service: ar ? 'خدمة بشرية' : 'Human Service',
    title: offer.title,
    description: offer.description ?? '',
    cards: {
      firstCard: {
        title: ar ? 'القيمة' : 'Value',
        price: offer.shahamhamValue != null ? formatNumber(offer.shahamhamValue, { locale }) : '٠',
        currency,
      },
      restCards: [
        {
          header: ar ? 'الإتاحة' : 'Availability',
          description:
            offer.duration != null
              ? formatDuration(offer.duration, offer.durationUnit, locale, durationUnitLabels)
              : ar
                ? 'متاح أي مدة'
                : 'Flexible',
        },
        {
          header: ar ? 'الحالة' : 'Status',
          description:
            offer.status === 'active'
              ? ar
                ? 'منشور'
                : 'Published'
              : ar
                ? 'غير منشور'
                : 'Unpublished',
        },
      ],
    },
    info: ar ? 'إيه اللي هتستلمه' : 'What you receive',
    data: offer.tags.map((tag) => tag.name),
    info2: ar ? 'شروط خاصة' : 'Terms',
    data2: [],
    provider: offer.provider
      ? {
          id: offer.provider.id,
          name: offer.provider.name,
          initial: providerInitial,
        }
      : null,
    assignedWorker: offer.assignedWorker
      ? {
          id: offer.assignedWorker.id,
          name: offer.assignedWorker.name,
          initial: workerInitial,
          role: offer.assignedWorker.headline ?? undefined,
        }
      : null,
  }
}

export function toResourceDetailView(
  offer: NamlyaOffer,
  locale = 'ar',
  durationUnitLabels?: DurationUnitLabels,
): NamliyaResourceView {
  const ar = locale === 'ar'
  const currency = ar ? 'شهمهم' : 'SHM'
  const providerInitial = Array.from(offer.provider?.name ?? '').at(0) ?? '·'
  const workerInitial = Array.from(offer.assignedWorker?.name ?? '').at(0) ?? '·'

  return {
    category: offer.tags[0]?.name ?? (ar ? 'مورد' : 'Resource'),
    resource: ar ? 'مورد مادي' : 'Material Resource',
    title: offer.title,
    description: offer.description ?? '',
    cards: {
      firstCard: {
        title: ar ? 'القيمة' : 'Value',
        price: offer.shahamhamValue != null ? formatNumber(offer.shahamhamValue, { locale }) : '٠',
        currency,
      },
      restCards: [
        {
          header: ar ? 'الإتاحة' : 'Availability',
          description:
            offer.duration != null
              ? formatDuration(offer.duration, offer.durationUnit, locale, durationUnitLabels)
              : ar
                ? 'حسب التوفر'
                : 'By availability',
        },
        {
          header: ar ? 'تأمين نقدي' : 'Cash deposit',
          description:
            offer.cashDepositEgp != null && offer.cashDepositEgp > 0
              ? `${formatNumber(offer.cashDepositEgp, { locale })} ${ar ? 'جنيه' : 'EGP'}`
              : ar
                ? 'لا يوجد'
                : 'None',
        },
      ],
    },
    info: ar ? 'شروط الاستخدام' : 'Terms of use',
    data: offer.tags.map((tag) => tag.name),
    images: offer.images
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((img) => ({ src: img.url, alt: offer.title })),
    provider: offer.provider
      ? {
          id: offer.provider.id,
          name: offer.provider.name,
          initial: providerInitial,
        }
      : null,
    assignedWorker: offer.assignedWorker
      ? {
          id: offer.assignedWorker.id,
          name: offer.assignedWorker.name,
          initial: workerInitial,
          role: offer.assignedWorker.headline ?? undefined,
        }
      : null,
    paymentNote: buildResourcePaymentNote(offer, locale),
  }
}

function buildResourcePaymentNote(offer: NamlyaOffer, locale: string): string | null {
  const ar = locale === 'ar'
  const parts: string[] = []
  const supervValue =
    offer.supervision?.shahamhamValue ??
    (offer.supervision ? offer.supervision.hours * offer.supervision.hourlyRate : null)
  if (supervValue != null) {
    parts.push(
      ar
        ? `+ ${formatNumber(supervValue, { locale })} شهمهم للإشراف`
        : `+ ${formatNumber(supervValue, { locale })} SHM for supervision`,
    )
  }
  if (offer.cashDepositEgp != null && offer.cashDepositEgp > 0) {
    parts.push(
      ar
        ? `+ ${formatNumber(offer.cashDepositEgp, { locale })} جنيه تأمين نقدي يُرَدّ`
        : `+ ${formatNumber(offer.cashDepositEgp, { locale })} EGP refundable cash deposit`,
    )
  }
  if (parts.length === 0) return null
  const joined = parts.join(' · ')
  const tax = ar ? 'التأمين مش خاضع للضريبة' : 'the deposit is not subject to tax'
  return offer.cashDepositEgp ? `${joined} — ${tax}` : joined
}
