export type BadgeLevel = 'basic' | 'pro' | 'elite'

export type RatingDirection = 'recipient_to_provider' | 'provider_to_recipient'

export type ProviderCriterionKey =
  'deliverables_completed' | 'quality' | 'attitude' | 'timeliness' | 'communication'

export type RecipientCriterionKey = 'attitude' | 'timeliness' | 'communication'

export type CriterionBadges = Partial<Record<ProviderCriterionKey, BadgeLevel>>

export type RatingSide = {
  overallIndex: BadgeLevel | null
  evaluationCount: number
  counts: Record<BadgeLevel, number>
}

export type RatingEntity = {
  overallIndex: BadgeLevel | null
  uniqueEvaluatorCount: number
  provider: RatingSide
  recipient: RatingSide
}

export type RatingBreakdown = {
  entityId: string
  criteria: Record<string, { score: number; badge: BadgeLevel }>
}

export type Review = {
  reviewId: string
  exchangeId: string
  evaluatorEntityId: string
  evaluatorName: string
  evaluatorType: 'user' | 'organization' | null
  evaluatorProfileStatus: 'ok' | 'not_found' | 'unavailable'
  evaluatedEntityId: string
  profilePhotoUrl: string | null
  logoUrl: string | null
  badge: BadgeLevel | null
  content: string
  createdAt: string
}

export type EvaluationStatus = 'pending' | 'submitted' | 'frozen'

export type Evaluation = {
  evaluationId: string
  exchangeId: string
  evaluatorEntityId: string
  evaluatedEntityId: string
  direction: RatingDirection
  overallBadge: BadgeLevel | null
  criterionBadges: Record<string, BadgeLevel>
  status: EvaluationStatus
  submittedAt: string | null
  year: number
  createdAt: string
}

export const PROVIDER_CRITERIA: readonly ProviderCriterionKey[] = [
  'deliverables_completed',
  'quality',
  'attitude',
  'timeliness',
  'communication',
]

export const RECIPIENT_CRITERIA: readonly RecipientCriterionKey[] = [
  'attitude',
  'timeliness',
  'communication',
]

export type SubmitEvaluationInput = {
  exchangeId: string
  overallBadge: BadgeLevel
  criterionBadges?: CriterionBadges
  review?: string
}

export type RatingEligibility = {
  status: 'eligible'
  exchangeId: string
  direction: RatingDirection
  evaluatedEntityId: string
}

export type OrgSatisfactionBadge = {
  organizationId: string
  badge: BadgeLevel | null
  score: number | null
}

export type OrgDetailedRating = {
  organizationId: string
  score: number | null
  badge: BadgeLevel | null
  totalReviews: number
  criteria: Record<string, { score: number; badge: BadgeLevel }>
}

export type ProfileBadge = {
  entityId: string
  badge: BadgeLevel | null
  score: number | null
}
