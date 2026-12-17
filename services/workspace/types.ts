import type { Badge } from '@/services/members/types'

export type SectionStatus = 'ok' | 'unavailable' | 'degraded'

export type SectionMeta = {
  status: SectionStatus
  code?: string
  message?: string
}

export type ScreenMeta = {
  requestId: string
  partial: boolean
  sections: Record<string, SectionMeta>
}

export type ScreenResponse<T> = {
  data: T
  meta: ScreenMeta
}

export type PageCursor = {
  hasMore: boolean
  nextCursor: string | null
}

/* ---------- Team / Admins ---------- */

export type TeamMemberServiceMetrics = {
  completedServices: number
  monthlyUsage?: string
  deliveredHours?: string
}

export type TeamMember = {
  membershipId: string
  accountId: string
  role: string
  isLockedByContract: boolean
  name: string | null
  headline: string | null
  imageUrl: string | null
  rating: Badge | null
  serviceMetrics: TeamMemberServiceMetrics | null
  cap: { monthlyUsage: string | null } | null
}

export type TeamData = {
  items: TeamMember[]
  page: PageCursor
}

export type TeamResponse = ScreenResponse<TeamData>

/* ---------- Office ---------- */

export type BalanceSummary = {
  creditLimit?: unknown
  availableCredit?: unknown
  frozen?: unknown
  postedBalance?: unknown
  reservedAmount?: unknown
  spendableAmount?: unknown
  monthlyAllowance?: unknown
  lifetimeEarnings?: unknown
  monthlyEarnings?: unknown
  deliveredHours?: unknown
  upcomingDecay?: unknown
}

export type OfficeSummary = {
  kind: string
  account: { accountId: string; name: string | null }
  organization: { organizationId: string; name: string } | null
  balance: BalanceSummary | null
  humanServiceCap?: number
  exchange: { operations: number; unreadMessages: number } | null
  marketplace: { drafts: number } | null
  notifications: { unreadCount: number } | null
  rating: Badge | null
  networkMetrics: unknown
}

export type OfficeResponse = ScreenResponse<OfficeSummary>

/* ---------- Shahamham Details ---------- */

export type ShahamhamMonthlyEarning = {
  month: string
  earned: number
}

export type ShahamhamDecayDetails = {
  dueAmount: number
  firstDecayAmount: number
  firstDecayMonths: number
  closestDecayAmount: number
  closestDecayRate: number
}

export type ShahamhamLastTransaction = {
  amount: number
  counterpartyName: string
  date: string
}

export type ShahamhamDetailsData = {
  monthly: ShahamhamMonthlyEarning[] | null
  decay: ShahamhamDecayDetails | null
  lastTransaction: ShahamhamLastTransaction | null
  joinedAt: string | null
}

export type ShahamhamDetailsResponse = ScreenResponse<ShahamhamDetailsData>

/* ---------- Management: Organizations ---------- */

export type ManagedOrganizationBalance = Record<string, unknown> | null

export type ManagedOrganization = {
  organizationId: string
  name: string
  status: string
  city: string | null
  imageUrl: string | null
  createdAt: string
  balance: ManagedOrganizationBalance
  memberCount?: number
  hakimaTokens?: number
  suspensionReason?: string | null
  invitationExpiresAt?: string | null
}

export type ManagementOrganizationsData = {
  items: ManagedOrganization[]
  page: PageCursor
}

export type ManagementOrganizationsResponse = ScreenResponse<ManagementOrganizationsData>

/* ---------- Management: Members ---------- */

export type MemberDecision = {
  status: string
  reason: string
  decisionReference: string | null
  actorId: string
  at: string
}

export type MemberMembership = {
  organizationId: string
  name: string
  role: string
}

export type ManagedMemberBalance = {
  spendableAmount?: number
  postedBalance?: number
} | null

export type ManagedMember = {
  accountId: string
  handle: string | null
  decisions: MemberDecision[] | null
  status: string
  createdAt: string
  name: string | null
  memberships: MemberMembership[]
  balance: ManagedMemberBalance
}

export type ManagementMembersData = {
  items: ManagedMember[]
  page: PageCursor
}

export type ManagementMembersResponse = ScreenResponse<ManagementMembersData>

/* ---------- Management: Decision ---------- */

export type DecisionInput = {
  reason: string
  decisionReference?: string
}

export type DecisionResult = {
  accountId: string
  status: string
  decisions: MemberDecision[]
}

/* ---------- Management: Support Tickets ---------- */

export type SupportTicket = {
  id: string
  authorId: string
  queue: string
  message: string
  createdAt: string
}
