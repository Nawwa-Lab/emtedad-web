// Temporary typed fixtures: the exchange endpoint will resolve the signed-in
// party's side (provider or recipient) from the exchange id.

export type ExchangeRatingSide = 'provider' | 'recipient'

export type ExchangeRatingCriterion =
  'deliverables' | 'quality' | 'ethics' | 'punctuality' | 'communication'

export type ExchangeRatingCounterparty = {
  nameKey: 'workshopStudio' | 'mishkatCulture'
  profileHref: string
}

export type ExchangeRating = {
  id: string
  side: ExchangeRatingSide
  titleKey: 'documentaryWorkshop'
  sessions: number
  closedOn: string
  counterparty: ExchangeRatingCounterparty
  value: number
  hours: number
  hourlyRate: number
  milestones: number
  criteria: ExchangeRatingCriterion[]
}

const exchangeRatings: Record<string, ExchangeRating> = {
  'ex-1041': {
    id: 'ex-1041',
    side: 'provider',
    titleKey: 'documentaryWorkshop',
    sessions: 3,
    closedOn: '2026-10-06',
    counterparty: {
      nameKey: 'workshopStudio',
      profileHref: '/organization/workshop-studio',
    },
    value: 500,
    hours: 20,
    hourlyRate: 25,
    milestones: 4,
    criteria: ['deliverables', 'quality', 'ethics', 'punctuality', 'communication'],
  },
  'ex-1042': {
    id: 'ex-1042',
    side: 'recipient',
    titleKey: 'documentaryWorkshop',
    sessions: 3,
    closedOn: '2026-10-06',
    counterparty: {
      nameKey: 'mishkatCulture',
      profileHref: '/organization/mishkat-culture',
    },
    value: 500,
    hours: 20,
    hourlyRate: 25,
    milestones: 4,
    criteria: ['ethics', 'punctuality', 'communication'],
  },
}

export const findExchangeRating = (id: string): ExchangeRating | null => exchangeRatings[id] ?? null
