import type { PageCursor } from '@/services/workspace/types'

export type MarketplaceType = 'namlya' | 'khalli_khales'

export type ExchangeType = 'human_service' | 'material_resource' | 'activity'

export type ExchangeStatus =
  'pending' | 'in_progress' | 'completed' | 'released' | 'disputed' | 'cancelled'

export type EntityType = 'organization' | 'user'

export type RatingContext = {
  providerType: EntityType
  recipientType: EntityType
  providerOrganizationId: string | null
  recipientOrganizationId: string | null
}

export type RequestData = {
  notes: string | null
  duration: number | null
  durationUnit: 'hours' | 'days' | 'sessions' | null
  preferredDate: string | null
  alternativeDate: string | null
}

export type AssignmentRole = 'coordination' | 'delivery' | 'takeover' | 'resource_supervision'

export type Assignment = {
  id: string
  workerId: string
  role: AssignmentRole
  deadline: string | null
  endedAt: string | null
  allocatedHours: number | null
  approvedHours: number | null
}

export type DeliveryEventKind =
  | 'started'
  | 'milestone'
  | 'complete'
  | 'rework'
  | 'handover'
  | 'return'
  | 'inspection'
  | 'cancelled'
  | 'released'

export type DeliveryEvent = {
  id: string
  kind: DeliveryEventKind
  actorId: string
  createdAt: string
  data: { notes?: string | null; evidence?: string[] | null; version?: number }
}

export type ExchangeDetail = {
  exchangeId: string
  status: ExchangeStatus
  market: MarketplaceType
  offerId: string
  shahamhamValue: number
  kind: ExchangeType
  requesterId: string
  requestData: RequestData | null
  cancelledBy: string | null
  cancelledBySide: string | null
  cancelledAt: string | null
  workStartedAt: string | null
  assignedWorkerId: string | null
  agreementLocked: boolean
  assignments: { items: Assignment[]; page: PageCursor }
  delivery: { items: DeliveryEvent[]; page: PageCursor }
}

export type ExchangeSummary = {
  exchangeId: string
  conversationId: string
  title: string | null
  provider: { id: string; name: string }
  recipient: { id: string; name: string }
  marketplaceType: MarketplaceType
  exchangeType: ExchangeType
  status: ExchangeStatus
  agreementLocked: boolean
  shahamhamValue: number
  assignedWorker: { id: string; name: string } | null
}

export type ExchangeListItem = {
  exchangeId: string
  status: ExchangeStatus
  market: MarketplaceType
  offerId: string
  shahamhamValue: number
}

export type ExchangeListPage = {
  data: {
    items: ExchangeListItem[]
    page: PageCursor
  }
}

export type CreateExchangeInput = {
  offerId: string
  expectedOfferUpdatedAt: string
  clientRequestId?: string
  requestData?: Partial<RequestData>
}

export type CreateExchangeResult = {
  data: {
    exchangeId: string
    conversationId: string
    agreementId: string
    status: 'pending'
    shahamhamValue: number
    createdAt: string
  }
}

export type VersionRef = { version: number; revision: number }

export type AssignmentInput = {
  workerId: string
  role?: AssignmentRole
  deadline?: string
  allocatedHours?: number
  replaces?: string
}

export type WorkInput = {
  notes?: string
  evidence?: string[]
}

export type ResourceKind = 'handover' | 'return' | 'inspection'

export type ResourceInput = {
  kind: ResourceKind
  notes?: string
  evidence: string[]
}

export type ApprovalInput = {
  workers?: { workerId: string; hours: number }[]
}
