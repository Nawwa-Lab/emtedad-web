import type { ExchangeStatus } from '@/services/exchanges/types'
import type { Badge } from '@/services/members/types'

export type { ExchangeStatus }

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

export type MonthlyAllowance = {
  month: string
  used: number
  remaining: number
}

export type BalanceSummary = {
  creditLimit: number
  availableCredit: number
  frozen: boolean
  postedBalance: number
  reservedAmount: number
  spendableAmount: number
  /** Current month first, then the months that can be spent in advance; null for organizations. */
  monthlyAllowance: MonthlyAllowance[] | null
  lifetimeEarnings: number
  monthlyEarnings: number
  deliveredHours: number
  upcomingDecay: { eligible: number; projectedDecay: number; firstEligibleAt: string | null } | null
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

/* ---------- Management: Queues ---------- */

export type QueueResponse = ScreenResponse<{ items: SupportTicket[]; page: PageCursor }>

/* ---------- Workspace Views ---------- */

export type DisplaySummary = {
  id: string | null
  type: 'organization' | 'user'
  name: string | null
  imageUrl: string | null
  headline: string | null
  city: string | null
}

export type ConversationCardView = {
  conversationId: string | null
  exchangeId: string | null
  status: ExchangeStatus | null
  market: string | null
  counterparty: DisplaySummary | null
  lastMessageAt: string | null
  unreadCount: number | null
  archivedAt: string | null
  exchangeTitle: string | null
  shahamhamValue: number | null
  lastMessageContent: string | null
}

export type ConversationListViewResponse = ScreenResponse<{
  items: ConversationCardView[]
  page: PageCursor
}>

export type MessageView = {
  messageId: string | null
  senderId: string | null
  senderName: string | null
  sender: DisplaySummary | null
  content: string | null
  sentAt: string | null
  sequence: string
  kind: string | null
  attachmentId: string | null
  fileUrl: string | null
  fileName: string | null
  fileSize: number | null
}

export type ConversationDetailView = {
  conversationId: string
  exchangeId: string | null
  status: ExchangeStatus | null
  market: string | null
  counterparty: DisplaySummary | null
  archivedAt: string | null
  readSequence: string | null
}

export type ConversationDetailViewResponse = ScreenResponse<ConversationDetailView>

export type ConversationMessagesViewResponse = ScreenResponse<{
  items: MessageView[]
  page: PageCursor
}>

export type FileAttachmentView = {
  fileId: string
  fileName: string
  mimeType: string | null
  size: number | null
  uploadedAt: string
}

export type AgreementTermsView = {
  deliverables?: string
  quantity?: string
  hours?: number
  duration?: string
  startDate?: string
  endDate?: string
  hourlyRate?: number
  shahamhamValue?: number
  conditions?: string
  rentalShahamhamValue?: number
  supervision?: { hours: number; hourlyRate: number; shahamhamValue: number } | null
  cashDepositEgp?: number
  returnDueAt?: string
  hasExternalVat14Percent?: boolean
}

export type AgreementView = {
  agreementId: string | null
  exchangeId: string | null
  version: number | null
  reason: string | null
  terms: AgreementTermsView
  status: string | null
  providerConfirmed: boolean
  recipientConfirmed: boolean
  provider: DisplaySummary | null
  recipient: DisplaySummary | null
  current: string | null
  versions: unknown | null
  amendments: unknown | null
}

export type AgreementViewResponse = ScreenResponse<AgreementView>

export type OperationView = {
  exchangeId: string | null
  status: ExchangeStatus | null
  market: string | null
  createdAt: string | null
  worker: DisplaySummary | null
  allocatedHours: number | null
  agreementHours: number | null
  recipient: DisplaySummary | null
  offerId: string | null
  listing: { offerId: string; title: string } | null
  completedAt: string | null
  releasedAt: string | null
}

export type OperationsViewResponse = ScreenResponse<{
  items: OperationView[]
  page: PageCursor
}>

export type PersonalAskStatus = ExchangeStatus

export type PersonalAskView = {
  exchangeId: string
  offerId: string
  status: ExchangeStatus
  market: string | null
  notes: string | null
  createdAt: string
  provider: DisplaySummary | null
  listing: { offerId: string; title: string } | null
}

export type PersonalAsksViewResponse = ScreenResponse<{
  items: PersonalAskView[]
  page: PageCursor
}>

export type DraftStatus = 'draft' | 'pending' | 'approved' | 'rejected'

export type DraftAction = 'edit' | 'submit' | 'delete' | 'approve' | 'reject' | 'unpublish'

export type DraftView = {
  draftId: string
  revision: number
  actions: DraftAction[]
  title: string
  category: string
  market: string | null
  status: DraftStatus
  publishedOfferId: string | null
  rejectionReason: string | null
  createdAt: string
}

export type MyDraftsViewResponse = ScreenResponse<{
  items: DraftView[]
  page: PageCursor
}>

export type AssignmentView = {
  exchangeId: string | null
  status: string | null
  market: string | null
  createdAt: string | null
  worker: DisplaySummary | null
  allocatedHours: number | null
  agreementHours: number | null
  recipient: DisplaySummary | null
  offerId: string | null
  listing: { title: string } | null
  completedAt: string | null
  releasedAt: string | null
}

export type AssignmentsViewResponse = ScreenResponse<{
  items: AssignmentView[]
  page: PageCursor
}>

export type DashboardSection = {
  section: string
  data: unknown
}

export type DashboardSectionResponse = ScreenResponse<DashboardSection>

export type DashboardNetworkResponse = ScreenResponse<{
  totalOrganizations: number
  totalMembers: number
  totalExchanges: number
}>

export type ShahamhamBalanceView = {
  postedBalance: number | null
  monthlyEarnings: number | null
  lifetimeEarnings: number | null
  deliveredHours: number | null
}

export type ShahamhamBalanceResponse = ScreenResponse<ShahamhamBalanceView>
