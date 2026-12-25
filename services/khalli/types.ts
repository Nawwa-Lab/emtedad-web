import type { ServiceDetail } from '@/components/CardDetail'
import type { Rating } from '@/components/StatusBadge'
import { DISPLAY_TIME_ZONE, formatNumber } from '@/lib/utils'

export type KhalliDirection = 'public-to-org' | 'public-to-member' | 'org-to-public'
export type KhalliOfferKind = 'human_service' | 'material_resource' | 'activity'
export type KhalliAudience = 'org' | 'member' | 'public' | null

export type KhalliDisplay = {
  id: string
  type: 'organization' | 'user'
  name: string
  imageUrl: string | null
  headline?: string | null
}

export type KhalliBadge = 'basic' | 'pro' | 'elite' | null

export type KhalliRating = {
  status: string
  badge: KhalliBadge
} | null

export type KhalliImage = {
  imageId: string
  url: string
  position: number
}

export type KhalliTag = {
  tagId: string
  name: string
}

export type KhalliParticipation = {
  registrationClosed: boolean
  canRegister: boolean
  canCancel: boolean
  capacity: number | null
  registered: number
  availableSeats: number | null
  waitlisted: number
  registration: 'registered' | 'waitlisted' | 'attended' | 'cancelled' | null
  eligible: boolean
} | null

export type KhalliOffer = {
  offerId: string
  title: string
  description: string | null
  kind: KhalliOfferKind
  market: 'khalli_khales'
  status: 'active' | 'unpublished'
  audience: KhalliAudience
  direction: KhalliDirection | null
  shahamhamValue: number | null
  totalShahamhamValue: number | null
  hasExternalVat14Percent: boolean
  startsAt: string | null
  endsAt: string | null
  duration: number | null
  durationMode: string | null
  durationUnit: string | null
  images: KhalliImage[]
  tags: KhalliTag[]
  provider: KhalliDisplay | null
  saved: boolean
  rating: KhalliRating
  participation: KhalliParticipation
  updatedAt: string
}

export type KhalliPage<T> = {
  data: {
    items: T[]
    page?: { hasMore: boolean; nextCursor: string | null }
  }
}

export type KhalliOverview = {
  data: {
    groups: Record<
      KhalliDirection,
      {
        items: KhalliOffer[]
        page?: { hasMore: boolean; nextCursor: string | null }
        href: string
      }
    >
  }
}

export type KhalliListQuery = {
  direction?: KhalliDirection
  kind?: KhalliOfferKind
  limit?: number
  cursor?: string
}

export type KhalliTransactions = {
  pendingRequests: number
  activeExchanges: number
  completedExchanges: number
}

export type KhalliMyOffer = KhalliOffer & {
  transactions: KhalliTransactions | null
}

export type MyOfferType = 'act' | 'svc' | 'res'
export type MyOfferActivityStatus = 'open' | 'closed' | 'done'
export type MyOfferTxStatus = 'none' | 'ask' | 'doing' | 'done'

export type KhalliMyOfferQuery = {
  direction?: KhalliDirection
  kind?: KhalliOfferKind
  status?: 'active' | 'unpublished'
  limit?: number
  cursor?: string
}

export type KhalliActivityPreview = {
  data: {
    price: number
    registrationClosed: boolean
    canRegister: boolean
    canCancel: boolean
    allocations: { month: string; amount: number }[]
    covered: boolean
    spendable: string | null
    canFund: boolean
  }
}

export type KhalliParticipantRow = {
  registrationId: string
  offerId: string
  status: 'registered' | 'waitlisted' | 'attended' | 'absent' | 'cancelled'
  registeredAt: string
  listing: null
  participant: { name: string; badge: string | null } | null
}

export type KhalliParticipantQuery = {
  status?: 'registered' | 'waitlisted' | 'attended' | 'cancelled'
  limit?: number
  cursor?: string
}

// View model matching KhalliKhalesOffer from data.ts

export type KhalliOfferCard = {
  id: string
  category: string
  title: string
  desc: string
  providerName: string
  providerRate: Rating | null
  price: string
  free?: boolean
  badgeVariant?: 'blue' | 'gold'
  note?: string
  offerId: string
  saved: boolean
  detail: ServiceDetail
}

function badgeToRating(badge: KhalliBadge): Rating | null {
  if (badge === 'elite') return 'elite'
  if (badge === 'pro') return 'pro'
  if (badge === 'basic') return 'basic'
  return null
}

export type KhalliOfferCardLabels = {
  free: string
  defaultCategory: string
  value: string
  seats: string
  seatsFull: string
  seatsAvailable: string
  duration: string
  availability: string
  available: string
  unavailable: string
  market: string
  whatYouGet: string
  request: string
  save: string
  close: string
  durationUnits: Record<string, string>
}

export function toKhalliOfferCard(
  offer: KhalliOffer,
  locale: string,
  currency: string,
  labels: KhalliOfferCardLabels,
): KhalliOfferCard {
  const isFree = offer.shahamhamValue === 0 || offer.shahamhamValue === null
  const price = isFree ? labels.free : formatNumber(offer.shahamhamValue!, { locale })
  const providerName = offer.provider?.name ?? '—'
  const category = offer.tags[0]?.name ?? labels.defaultCategory

  const isResource = offer.kind === 'material_resource'
  const badgeVariant: 'blue' | 'gold' = isResource ? 'gold' : 'blue'

  let note: string | undefined
  if (offer.participation) {
    const p = offer.participation
    const seats = p.capacity != null ? formatNumber(p.capacity, { locale }) : null
    const avail = p.availableSeats != null ? formatNumber(p.availableSeats, { locale }) : null
    if (seats && avail) {
      note =
        p.availableSeats === 0
          ? `${seats} ${labels.seatsFull}`
          : `${seats} ${labels.seatsAvailable} ${avail}`
    }
  }

  const durationText = offer.duration != null ? formatNumber(offer.duration, { locale }) : null
  const unitLabel = offer.durationUnit
    ? (labels.durationUnits[offer.durationUnit] ?? offer.durationUnit)
    : ''

  const restCards: ServiceDetail['cards']['restCards'] = []
  if (note) {
    restCards.push({ header: labels.seats, description: note })
  }
  if (durationText) {
    restCards.push({
      header: labels.duration,
      description: `${durationText} ${unitLabel}`.trim(),
    })
  }
  restCards.push({
    header: labels.availability,
    description: offer.status === 'active' ? labels.available : labels.unavailable,
  })

  return {
    id: offer.offerId,
    category,
    title: offer.title,
    desc: offer.description ?? '',
    providerName,
    providerRate: badgeToRating(offer.rating?.badge ?? null),
    price,
    free: isFree,
    badgeVariant,
    note,
    offerId: offer.offerId,
    saved: offer.saved,
    detail: {
      type: `${category} · ${labels.market}`,
      title: offer.title,
      desc: offer.description ?? '',
      cards: {
        firstCard: { title: labels.value, price, currency: isFree ? '' : currency },
        restCards,
      },
      info: labels.whatYouGet,
      data: offer.tags.map((t) => t.name),
      providerName,
      providerRate: badgeToRating(offer.rating?.badge ?? null),
      request: labels.request,
      save: labels.save,
      close: labels.close,
    },
  }
}

// ── My-offer card (panels 38 / 41) ──────────────────────────────────

export type MyOfferCardLabels = {
  value: string
  seats: string
  duration: string
  availability: string
  available: string
  unavailable: string
  market: string
  close: string
  free: string
  defaultCategory: string
  durationUnits: Record<string, string>
  registeredOf: string
  seatsFull: string
  seatsLeft: string
  waitlist: string
  registrationClosed: string
  pendingRequests: string
  activeExchanges: string
  completedExchanges: string
  noActivity: string
}

type CardActionKey = string

export type MyOfferAction = {
  key: CardActionKey
  variant?: 'primary' | 'outline' | 'danger'
  href?: string
}

export type MyOfferCard = {
  id: string
  category: string
  title: string
  desc: string
  price: string
  free?: boolean
  badgeVariant?: 'blue' | 'gold'
  offerType: MyOfferType
  offerStatus: MyOfferActivityStatus | MyOfferTxStatus
  audience: 'org' | 'mem' | null
  direction: KhalliDirection | null
  infoRows: import('@/components/ServicesCard').ServiceCardInfoRow[]
  actions: MyOfferAction[]
  detail: import('@/components/CardDetail').ServiceDetail
  providerName: string
  providerRate: Rating | null
}

function deriveOfferType(kind: KhalliOfferKind): MyOfferType {
  if (kind === 'activity') return 'act'
  if (kind === 'material_resource') return 'res'
  return 'svc'
}

function deriveActivityStatus(offer: KhalliMyOffer): MyOfferActivityStatus {
  if (offer.status === 'unpublished') return 'done'
  if (offer.participation?.registrationClosed) return 'closed'
  return 'open'
}

function deriveTxStatus(tx: KhalliTransactions | null): MyOfferTxStatus {
  if (!tx) return 'none'
  if (tx.activeExchanges > 0) return 'doing'
  if (tx.pendingRequests > 0) return 'ask'
  if (tx.completedExchanges > 0) return 'done'
  return 'none'
}

function deriveAudience(direction: KhalliDirection | null): 'org' | 'mem' | null {
  if (direction === 'public-to-org') return 'org'
  if (direction === 'public-to-member') return 'mem'
  return null
}

function activityInfoRows(
  offer: KhalliMyOffer,
  locale: string,
  labels: MyOfferCardLabels,
): import('@/components/ServicesCard').ServiceCardInfoRow[] {
  const p = offer.participation
  if (!p) return []
  const rows: import('@/components/ServicesCard').ServiceCardInfoRow[] = []
  const registered = formatNumber(p.registered, { locale })
  if (p.capacity != null) {
    const capacity = formatNumber(p.capacity, { locale })
    const avail = p.availableSeats != null ? formatNumber(p.availableSeats, { locale }) : null
    const pct = p.capacity > 0 ? `${Math.round((p.registered / p.capacity) * 100)}%` : '0%'
    const full = p.availableSeats === 0
    rows.push({
      kind: 'text',
      segs: [
        { text: registered, bold: true },
        {
          text: ` ${labels.registeredOf} ${capacity}${full ? ` · ${labels.seatsFull}` : avail ? ` · ${labels.seatsLeft} ${avail}` : ''}`,
        },
      ],
      seat: { pct, full },
    })
  } else {
    rows.push({
      kind: 'text',
      segs: [{ text: registered, bold: true }, { text: ` ${labels.registeredOf} ∞` }],
    })
  }
  if (p.waitlisted > 0) {
    rows.push({
      kind: 'text',
      segs: [{ text: `${labels.waitlist} ${formatNumber(p.waitlisted, { locale })}` }],
    })
  }
  if (p.registrationClosed) {
    rows.push({ kind: 'text', segs: [{ text: labels.registrationClosed }] })
  }
  return rows
}

function txInfoRows(
  tx: KhalliTransactions | null,
  locale: string,
  labels: MyOfferCardLabels,
): import('@/components/ServicesCard').ServiceCardInfoRow[] {
  if (!tx) return [{ kind: 'text', segs: [{ text: labels.noActivity }] }]
  const rows: import('@/components/ServicesCard').ServiceCardInfoRow[] = []
  if (tx.pendingRequests > 0) {
    rows.push({
      kind: 'text',
      segs: [
        { text: formatNumber(tx.pendingRequests, { locale }), bold: true },
        { text: ` ${labels.pendingRequests}` },
      ],
    })
  }
  if (tx.activeExchanges > 0) {
    rows.push({
      kind: 'text',
      segs: [
        { text: formatNumber(tx.activeExchanges, { locale }), bold: true },
        { text: ` ${labels.activeExchanges}` },
      ],
    })
  }
  if (tx.completedExchanges > 0) {
    rows.push({
      kind: 'text',
      segs: [
        { text: formatNumber(tx.completedExchanges, { locale }), bold: true },
        { text: ` ${labels.completedExchanges}` },
      ],
    })
  }
  if (rows.length === 0) rows.push({ kind: 'text', segs: [{ text: labels.noActivity }] })
  return rows
}

function activityActions(status: MyOfferActivityStatus, offerId: string): MyOfferAction[] {
  const participantsHref = `/khalli-khales/activities/${offerId}/participants`
  switch (status) {
    case 'open':
      return [
        { key: 'participants', variant: 'primary', href: participantsHref },
        { key: 'edit' },
        { key: 'closeRegistration', variant: 'danger' },
      ]
    case 'closed':
      return [
        { key: 'participants', variant: 'primary', href: participantsHref },
        { key: 'reopen' },
      ]
    case 'done':
      return [
        { key: 'attendance', variant: 'primary', href: participantsHref },
        { key: 'seeRatings' },
      ]
  }
}

function txActions(status: MyOfferTxStatus, isOrg: boolean): MyOfferAction[] {
  switch (status) {
    case 'none':
      return [{ key: 'edit' }, { key: 'unpublish' }, { key: 'delete', variant: 'danger' }]
    case 'ask':
      return [
        { key: 'accept', variant: 'primary' },
        { key: 'reject', variant: 'danger' },
        { key: 'conversation' },
      ]
    case 'doing':
      return isOrg
        ? [
            { key: 'markDonePlain', variant: 'primary' },
            { key: 'changeMember' },
            { key: 'reproach', variant: 'danger' },
          ]
        : [
            { key: 'markDoneDelivered', variant: 'primary' },
            { key: 'conversation' },
            { key: 'reproach', variant: 'danger' },
          ]
    case 'done':
      return [{ key: 'rate', variant: 'primary' }, { key: 'agreement' }]
  }
}

export function toMyOfferCard(
  offer: KhalliMyOffer,
  locale: string,
  currency: string,
  labels: MyOfferCardLabels,
  isOrg: boolean,
): MyOfferCard {
  const offerType = deriveOfferType(offer.kind)
  const isActivity = offerType === 'act'
  const offerStatus = isActivity ? deriveActivityStatus(offer) : deriveTxStatus(offer.transactions)
  const isFree = offer.shahamhamValue === 0 || offer.shahamhamValue === null
  const price = isFree ? labels.free : formatNumber(offer.shahamhamValue!, { locale })
  const category = offer.tags[0]?.name ?? labels.defaultCategory
  const isResource = offer.kind === 'material_resource'
  const providerName = offer.provider?.name ?? '—'
  const unitLabel = offer.durationUnit
    ? (labels.durationUnits[offer.durationUnit] ?? offer.durationUnit)
    : ''
  const durationText = offer.duration != null ? formatNumber(offer.duration, { locale }) : null

  const restCards: { header: string; description: string }[] = []
  if (durationText) {
    restCards.push({ header: labels.duration, description: `${durationText} ${unitLabel}`.trim() })
  }
  restCards.push({
    header: labels.availability,
    description: offer.status === 'active' ? labels.available : labels.unavailable,
  })

  return {
    id: offer.offerId,
    category,
    title: offer.title,
    desc: offer.description ?? '',
    price,
    free: isFree,
    badgeVariant: isResource ? 'gold' : 'blue',
    offerType,
    offerStatus,
    audience: deriveAudience(offer.direction),
    direction: offer.direction,
    infoRows: isActivity
      ? activityInfoRows(offer, locale, labels)
      : txInfoRows(offer.transactions, locale, labels),
    actions: isActivity
      ? activityActions(offerStatus as MyOfferActivityStatus, offer.offerId)
      : txActions(offerStatus as MyOfferTxStatus, isOrg),
    detail: {
      type: `${category} · ${labels.market}`,
      title: offer.title,
      desc: offer.description ?? '',
      cards: {
        firstCard: { title: labels.value, price, currency: isFree ? '' : currency },
        restCards,
      },
      info: '',
      data: offer.tags.map((t) => t.name),
      providerName,
      providerRate: badgeToRating(offer.rating?.badge ?? null),
      request: '',
      close: labels.close,
    },
    providerName,
    providerRate: badgeToRating(offer.rating?.badge ?? null),
  }
}

// ── Offer detail (panels 33/34) ─────────────────────────────────────

export type KhalliOfferDetail = KhalliOffer & {
  category: KhalliOfferKind
  marketplaceType: string
  assignedWorkerId: string | null
  activitySubtype: string | null
  pricingMode: string | null
  hours: number | null
  hourlyRate: number | null
  instructorHours: number | null
  capacity: number | null
  registrationDeadline: string | null
  scheduleText: string | null
  cashDepositEgp: number | null
  supervision: { shahamhamValue: number } | null
  totalShahamhamValue: number | null
  canEdit: boolean
}

export type OfferDetailLabels = {
  value: string
  hours: string
  hourlyRate: string
  availability: string
  delivery: string
  category: string
  available: string
  unavailable: string
  free: string
  defaultCategory: string
  currency: string
  durationUnits: Record<string, string>
}

export type OfferDetailView = {
  id: string
  category: string
  title: string
  description: string
  facts: { key: string; label: string; value: string; highlight?: boolean }[]
  tags: string[]
  price: string
  isFree: boolean
  providerName: string
  providerInitial: string
  providerProfileHref: string
  providerBadge: Rating | null
  saved: boolean
  offerId: string
  canRequest: boolean
  canRegister: boolean
  canCancel: boolean
  formula: { hours: number; rate: number; total: number; seats?: number } | null
}

function deriveFormula(
  offer: KhalliOfferDetail,
): { hours: number; rate: number; total: number; seats?: number } | null {
  if (offer.hourlyRate == null) return null
  if (offer.kind === 'activity' && offer.instructorHours != null && offer.capacity != null) {
    const total = Math.round((offer.instructorHours * offer.hourlyRate) / offer.capacity)
    return { hours: offer.instructorHours, rate: offer.hourlyRate, seats: offer.capacity, total }
  }
  if (offer.hours != null) {
    const total = offer.hours * offer.hourlyRate
    return { hours: offer.hours, rate: offer.hourlyRate, total }
  }
  return null
}

export function toOfferDetailView(
  offer: KhalliOfferDetail,
  locale: string,
  labels: OfferDetailLabels,
): OfferDetailView {
  const isFree = !offer.shahamhamValue
  const price = isFree ? labels.free : formatNumber(offer.shahamhamValue!, { locale })
  const category = offer.tags[0]?.name ?? labels.defaultCategory
  const providerName = offer.provider?.name ?? '—'

  const unitLabel = offer.durationUnit
    ? (labels.durationUnits[offer.durationUnit] ?? offer.durationUnit)
    : ''
  const durationText = offer.duration != null ? formatNumber(offer.duration, { locale }) : null

  const facts: OfferDetailView['facts'] = [
    { key: 'value', label: labels.value, value: `${price} ${labels.currency}`, highlight: true },
  ]
  if (durationText) {
    facts.push({ key: 'hours', label: labels.hours, value: `${durationText} ${unitLabel}`.trim() })
  }
  if (offer.hourlyRate != null) {
    facts.push({
      key: 'hourlyRate',
      label: labels.hourlyRate,
      value: `${formatNumber(offer.hourlyRate, { locale })} ${labels.currency}`,
    })
  }
  facts.push({
    key: 'availability',
    label: labels.availability,
    value: offer.status === 'active' ? labels.available : labels.unavailable,
  })
  if (offer.scheduleText) {
    facts.push({ key: 'delivery', label: labels.delivery, value: offer.scheduleText })
  }
  facts.push({ key: 'category', label: labels.category, value: category })

  return {
    id: offer.offerId,
    category,
    title: offer.title,
    description: offer.description ?? '',
    facts,
    tags: offer.tags.map((t) => t.name),
    price,
    isFree,
    providerName,
    providerInitial: Array.from(providerName)[0] ?? '—',
    providerProfileHref: `/member/${offer.provider?.id ?? ''}`,
    providerBadge: badgeToRating(offer.rating?.badge ?? null),
    saved: offer.saved,
    offerId: offer.offerId,
    canRequest: offer.kind !== 'activity',
    canRegister: offer.participation?.canRegister ?? false,
    canCancel: offer.participation?.canCancel ?? false,
    formula: deriveFormula(offer),
  }
}

// ── Activity detail (panels 35) ────────────────────────────────────

export type ActivityDetailLabels = {
  seatPrice: string
  seats: string
  date: string
  time: string
  place: string
  deadline: string
  available: string
  unavailable: string
  free: string
  defaultCategory: string
  currency: string
}

export type ActivityDetailView = {
  id: string
  category: string
  title: string
  description: string
  seatsLeft: number | null
  facts: { key: string; label: string; value: string; variant: 'hi' | 'warn' | 'default' }[]
  tags: string[]
  price: string
  isFree: boolean
  providerName: string
  providerInitial: string
  providerProfileHref: string
  providerBadge: Rating | null
  saved: boolean
  offerId: string
  canRegister: boolean
  canCancel: boolean
  formula: { hours: number; rate: number; total: number; seats?: number } | null
}

export function toActivityDetailView(
  offer: KhalliOfferDetail,
  locale: string,
  labels: ActivityDetailLabels,
): ActivityDetailView {
  const isFree = !offer.shahamhamValue
  const price = isFree ? labels.free : formatNumber(offer.shahamhamValue!, { locale })
  const category = offer.tags[0]?.name ?? labels.defaultCategory
  const providerName = offer.provider?.name ?? '—'

  const p = offer.participation
  const seatsLeft = p?.availableSeats ?? null
  const capacityText = p?.capacity != null ? formatNumber(p.capacity, { locale }) : '—'
  const availText = p?.availableSeats != null ? formatNumber(p.availableSeats, { locale }) : '—'

  const dateOpts: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: DISPLAY_TIME_ZONE,
  }
  const dateLoc = locale === 'ar' ? 'ar-EG' : 'en-US'
  const startDate = offer.startsAt
    ? new Date(offer.startsAt).toLocaleDateString(dateLoc, dateOpts)
    : '—'
  const deadlineDate = offer.registrationDeadline
    ? new Date(offer.registrationDeadline).toLocaleDateString(dateLoc, dateOpts)
    : '—'

  const facts: ActivityDetailView['facts'] = [
    { key: 'price', label: labels.seatPrice, value: `${price} ${labels.currency}`, variant: 'hi' },
    {
      key: 'seats',
      label: labels.seats,
      value: `${capacityText} — ${labels.seats} ${availText}`,
      variant: 'default',
    },
    { key: 'date', label: labels.date, value: startDate, variant: 'default' },
    { key: 'time', label: labels.time, value: offer.scheduleText ?? '—', variant: 'default' },
    { key: 'place', label: labels.place, value: '—', variant: 'default' },
    { key: 'deadline', label: labels.deadline, value: deadlineDate, variant: 'warn' },
  ]

  return {
    id: offer.offerId,
    category,
    title: offer.title,
    description: offer.description ?? '',
    seatsLeft,
    facts,
    tags: offer.tags.map((t) => t.name),
    price,
    isFree,
    providerName,
    providerInitial: Array.from(providerName)[0] ?? '—',
    providerProfileHref: `/member/${offer.provider?.id ?? ''}`,
    providerBadge: badgeToRating(offer.rating?.badge ?? null),
    saved: offer.saved,
    offerId: offer.offerId,
    canRegister: offer.participation?.canRegister ?? false,
    canCancel: offer.participation?.canCancel ?? false,
    formula: deriveFormula(offer),
  }
}

// ── My-registrations card (panel 43) ────────────────────────────────

export type KhalliRegistrationStatus = 'registered' | 'waitlisted' | 'attended' | 'cancelled'

export type KhalliRegistrationListing = {
  offerId: string
  title: string
  description: string | null
  kind: string
  market: string
  status: string
  shahamhamValue: number | null
  totalShahamhamValue: number | null
  hasExternalVat14Percent: boolean
  startsAt: string | null
  endsAt: string | null
  duration: number | null
  durationMode: string | null
  durationUnit: string | null
  images: KhalliImage[]
  tags: KhalliTag[]
}

export type KhalliRegistration = {
  registrationId: string
  offerId: string
  status: KhalliRegistrationStatus
  registeredAt: string
  listing: KhalliRegistrationListing | null
  provider: KhalliDisplay | null
}

export type KhalliRegistrationQuery = {
  status?: KhalliRegistrationStatus
  limit?: number
  cursor?: string
}

export type RegistrationCardStatus = 'reg' | 'wait' | 'att' | 'cx'

export type RegistrationCardLabels = {
  value: string
  market: string
  close: string
  free: string
  defaultCategory: string
  durationUnits: Record<string, string>
  date: string
  viewActivity: string
}

export type RegistrationCard = {
  id: string
  category: string
  title: string
  desc: string
  price: string
  free?: boolean
  badgeVariant?: 'blue' | 'gold'
  registrationStatus: RegistrationCardStatus
  infoRows: import('@/components/ServicesCard').ServiceCardInfoRow[]
  actions: MyOfferAction[]
  detail: ServiceDetail
  providerName: string
  providerRate: Rating | null
}

function mapRegistrationStatus(status: KhalliRegistrationStatus): RegistrationCardStatus {
  switch (status) {
    case 'registered':
      return 'reg'
    case 'waitlisted':
      return 'wait'
    case 'attended':
      return 'att'
    case 'cancelled':
      return 'cx'
  }
}

function registrationInfoRows(
  reg: KhalliRegistration,
): import('@/components/ServicesCard').ServiceCardInfoRow[] {
  const rows: import('@/components/ServicesCard').ServiceCardInfoRow[] = []
  if (reg.provider?.name) {
    rows.push({ kind: 'text', segs: [{ text: reg.provider.name, bold: true }] })
  }
  if (reg.listing?.startsAt) {
    const date = new Date(reg.listing.startsAt)
    rows.push({
      kind: 'text',
      segs: [
        {
          text: date.toLocaleDateString('ar-EG', {
            day: 'numeric',
            month: 'long',
            timeZone: DISPLAY_TIME_ZONE,
          }),
        },
      ],
    })
  }
  return rows
}

function registrationActions(status: RegistrationCardStatus, offerId: string): MyOfferAction[] {
  switch (status) {
    case 'reg':
      return [
        { key: 'viewActivity', href: `/khalli-khales/activities/${offerId}` },
        { key: 'cancelRegistration', variant: 'danger' },
      ]
    case 'wait':
      return [
        { key: 'viewActivity', href: `/khalli-khales/activities/${offerId}` },
        { key: 'leaveWaitlist', variant: 'danger' },
      ]
    case 'att':
      return [{ key: 'viewActivity', href: `/khalli-khales/activities/${offerId}` }]
    case 'cx':
      return [{ key: 'viewActivity', href: `/khalli-khales/activities/${offerId}` }]
  }
}

export function toRegistrationCard(
  reg: KhalliRegistration,
  locale: string,
  currency: string,
  labels: RegistrationCardLabels,
): RegistrationCard {
  const registrationStatus = mapRegistrationStatus(reg.status)
  const listing = reg.listing
  const isFree = !listing?.shahamhamValue
  const price = isFree ? labels.free : formatNumber(listing!.shahamhamValue!, { locale })
  const category = listing?.tags[0]?.name ?? labels.defaultCategory
  const providerName = reg.provider?.name ?? '—'
  const unitLabel = listing?.durationUnit
    ? (labels.durationUnits[listing.durationUnit] ?? listing.durationUnit)
    : ''
  const durationText = listing?.duration != null ? formatNumber(listing.duration, { locale }) : null

  const restCards: { header: string; description: string }[] = []
  if (listing?.startsAt) {
    const date = new Date(listing.startsAt)
    restCards.push({
      header: labels.date,
      description: date.toLocaleDateString('ar-EG', {
        day: 'numeric',
        month: 'long',
        timeZone: DISPLAY_TIME_ZONE,
      }),
    })
  }
  if (durationText) {
    restCards.push({ header: labels.date, description: `${durationText} ${unitLabel}`.trim() })
  }

  return {
    id: reg.registrationId,
    category,
    title: listing?.title ?? '—',
    desc: listing?.description ?? '',
    price,
    free: isFree,
    badgeVariant: 'blue',
    registrationStatus,
    infoRows: registrationInfoRows(reg),
    actions: registrationActions(registrationStatus, reg.offerId),
    detail: {
      type: `${category} · ${labels.market}`,
      title: listing?.title ?? '—',
      desc: listing?.description ?? '',
      cards: {
        firstCard: { title: labels.value, price, currency: isFree ? '' : currency },
        restCards,
      },
      info: '',
      data: listing?.tags.map((t) => t.name) ?? [],
      providerName,
      providerRate: null,
      request: labels.viewActivity,
      close: labels.close,
    },
    providerName,
    providerRate: null,
  }
}

// ── My-asks card (panels 40 / 42) ───────────────────────────────────

export type KhalliAsk = {
  exchangeId: string
  offerId: string | null
  status: import('@/services/exchanges/types').ExchangeStatus
  createdAt: string
  requester: KhalliDisplay | null
  provider: KhalliDisplay | null
  listing: { title: string; kind: string } | null
  rating: KhalliRating
}

export type KhalliAskQuery = {
  status?: import('@/services/exchanges/types').ExchangeStatus
  limit?: number
  cursor?: string
}

export type MyAskStatus = 'ask' | 'doing' | 'done'
export type MyAskType = 'svc' | 'res'

export type MyAskCardLabels = {
  value: string
  market: string
  close: string
  free: string
  defaultCategory: string
  pending: string
  inProgress: string
  completed: string
  durationUnits: Record<string, string>
}

export type MyAskCard = {
  id: string
  category: string
  title: string
  desc: string
  price: string
  badgeVariant?: 'blue' | 'gold'
  askStatus: MyAskStatus
  askType: MyAskType
  infoRows: import('@/components/ServicesCard').ServiceCardInfoRow[]
  actions: MyOfferAction[]
  detail: ServiceDetail
  providerName: string
  providerRate: Rating | null
}

function deriveAskStatus(ask: KhalliAsk): MyAskStatus {
  if (ask.status === 'completed' || ask.status === 'released') return 'done'
  if (ask.status === 'in_progress' || ask.status === 'disputed') return 'doing'
  return 'ask'
}

function deriveAskType(kind: string | undefined): MyAskType {
  if (kind === 'material_resource') return 'res'
  return 'svc'
}

function askInfoRows(
  ask: KhalliAsk,
  labels: MyAskCardLabels,
): import('@/components/ServicesCard').ServiceCardInfoRow[] {
  const rows: import('@/components/ServicesCard').ServiceCardInfoRow[] = []
  const statusText =
    ask.status === 'pending'
      ? labels.pending
      : ask.status === 'completed' || ask.status === 'released'
        ? labels.completed
        : labels.inProgress
  rows.push({ kind: 'pill', text: statusText })
  if (ask.provider?.name) {
    rows.push({ kind: 'text', segs: [{ text: ask.provider.name, bold: true }] })
  }
  return rows
}

function askActionsOrg(status: MyAskStatus): MyOfferAction[] {
  switch (status) {
    case 'ask':
      return [
        { key: 'seeReplies', variant: 'primary' },
        { key: 'withdraw', variant: 'danger' },
      ]
    case 'doing':
      return [
        { key: 'markDoneGot', variant: 'primary' },
        { key: 'changeWatcher' },
        { key: 'reproach', variant: 'danger' },
      ]
    case 'done':
      return [{ key: 'rate', variant: 'primary' }, { key: 'agreement' }]
  }
}

function askActionsCommunity(status: MyAskStatus): MyOfferAction[] {
  switch (status) {
    case 'ask':
      return [{ key: 'cancelRequest', variant: 'danger' }, { key: 'conversation' }]
    case 'doing':
      return [
        { key: 'markDoneReceived', variant: 'primary' },
        { key: 'conversation' },
        { key: 'reproach', variant: 'danger' },
      ]
    case 'done':
      return [{ key: 'rate', variant: 'primary' }, { key: 'agreement' }]
  }
}

export function toMyAskCard(
  ask: KhalliAsk,
  locale: string,
  currency: string,
  labels: MyAskCardLabels,
  isOrg: boolean,
): MyAskCard {
  const askStatus = deriveAskStatus(ask)
  const askType = deriveAskType(ask.listing?.kind)
  const category = labels.defaultCategory
  const title = ask.listing?.title ?? '—'
  const providerName = ask.provider?.name ?? '—'
  const isResource = ask.listing?.kind === 'material_resource'

  return {
    id: ask.exchangeId,
    category,
    title,
    desc: '',
    price: '',
    badgeVariant: isResource ? 'gold' : 'blue',
    askStatus,
    askType,
    infoRows: askInfoRows(ask, labels),
    actions: isOrg ? askActionsOrg(askStatus) : askActionsCommunity(askStatus),
    detail: {
      type: `${category} · ${labels.market}`,
      title,
      desc: '',
      cards: { firstCard: { title: labels.value, price: '', currency }, restCards: [] },
      info: '',
      data: [],
      providerName,
      providerRate: badgeToRating(ask.rating?.badge ?? null),
      request: '',
      close: labels.close,
    },
    providerName,
    providerRate: badgeToRating(ask.rating?.badge ?? null),
  }
}

// ── History (panel 44) ──────────────────────────────────────────────

export type KhalliHistoryExchange = {
  exchangeId: string
  offerId: string
  status: string
  completedAt: string | null
  releasedAt: string | null
  shahamhamValue: number | string | null
}

export type KhalliHistory = {
  data: {
    registrations: {
      items: KhalliRegistration[]
      page?: { hasMore: boolean; nextCursor: string | null }
    }
    exchanges: {
      items: KhalliHistoryExchange[]
      page?: { hasMore: boolean; nextCursor: string | null }
    } | null
  }
}

export type KhalliHistoryQuery = {
  limit?: number
  registrationCursor?: string
  exchangeCursor?: string
}

export type HistoryKind = 'served' | 'requested' | 'attended' | 'borrowed'

export type HistoryRating = {
  value: string
  comment: string
  tone?: 'gold' | 'surface'
}

export type HistoryItem = {
  id: string
  kind: HistoryKind
  title: string
  provider: string
  date: string
  amount: string
  out?: boolean
  mine: HistoryRating | null
  theirs: HistoryRating | null
}

export type HistoryGroup = {
  label: string
  items: HistoryItem[]
}

export type HistoryCardLabels = {
  currency: string
  kindAttended: string
}

function registrationToHistoryItem(reg: KhalliRegistration, locale: string): HistoryItem {
  const title = reg.listing?.title ?? '—'
  const provider = reg.provider?.name ?? '—'
  const completedAt = reg.registeredAt ? new Date(reg.registeredAt) : new Date()
  const date = completedAt.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    day: 'numeric',
    month: 'long',
    timeZone: DISPLAY_TIME_ZONE,
  })
  const val = reg.listing?.shahamhamValue
  const amount = val ? `−${formatNumber(val, { locale })}` : '−٠'

  return {
    id: reg.registrationId,
    kind: 'attended',
    title,
    provider,
    date,
    amount,
    out: true,
    mine: null,
    theirs: null,
  }
}

function exchangeToHistoryItem(ex: KhalliHistoryExchange, locale: string): HistoryItem {
  const completedAt = ex.completedAt ? new Date(ex.completedAt) : new Date()
  const date = completedAt.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    day: 'numeric',
    month: 'long',
    timeZone: DISPLAY_TIME_ZONE,
  })
  const rawVal =
    typeof ex.shahamhamValue === 'number'
      ? ex.shahamhamValue
      : typeof ex.shahamhamValue === 'string'
        ? Number(ex.shahamhamValue)
        : 0
  const out = rawVal > 0
  const amount = `${out ? '−' : '+'}${formatNumber(Math.abs(rawVal), { locale })}`

  return {
    id: ex.exchangeId,
    kind: 'requested',
    title: '—',
    provider: '—',
    date,
    amount,
    out,
    mine: null,
    theirs: null,
  }
}

export function toHistoryGroups(
  history: KhalliHistory,
  locale: string,
): { groups: HistoryGroup[]; stats: { done: number; earned: number; spent: number } } {
  const allItems: (HistoryItem & { sortDate: Date })[] = []

  for (const reg of history.data.registrations.items) {
    const item = registrationToHistoryItem(reg, locale)
    allItems.push({ ...item, sortDate: new Date(reg.registeredAt) })
  }

  if (history.data.exchanges) {
    for (const ex of history.data.exchanges.items) {
      const item = exchangeToHistoryItem(ex, locale)
      allItems.push({ ...item, sortDate: ex.completedAt ? new Date(ex.completedAt) : new Date() })
    }
  }

  allItems.sort((a, b) => b.sortDate.getTime() - a.sortDate.getTime())

  let earned = 0
  let spent = 0
  for (const item of allItems) {
    const raw = Number(
      item.amount
        .replace(/[^٠-٩0-9.-]/g, '')
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))),
    )
    if (item.out) spent += Math.abs(raw) || 0
    else earned += Math.abs(raw) || 0
  }

  const groupMap = new Map<string, HistoryItem[]>()
  for (const item of allItems) {
    const monthLabel = item.sortDate.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: DISPLAY_TIME_ZONE,
    })
    const existing = groupMap.get(monthLabel)
    if (existing) existing.push(item)
    else groupMap.set(monthLabel, [item])
  }

  const groups = Array.from(groupMap.entries()).map(([label, items]) => ({ label, items }))

  return { groups, stats: { done: allItems.length, earned, spent } }
}
