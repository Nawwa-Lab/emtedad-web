export type NotificationType =
  | 'announcement'
  | 'exchange.request.created'
  | 'exchange.completed'
  | 'agreement.amendment.proposed'
  | 'agreement.amendment.decided'
  | 'agreement.amendment.edited'
  | 'agreement.amendment.withdrawn'

export type NotificationReferences = {
  requestId?: string
  exchangeId?: string
  conversationId?: string
  offerId?: string
  marketplaceType?: string
  providerType?: string
  agreementId?: string
  version?: number
  amendmentId?: string
  announcementId?: string
}

export type NotificationItem = {
  notificationId: string
  type: NotificationType
  title: string | null
  body: string | null
  references: NotificationReferences
  actionUrl: string | null
  createdAt: string
  readAt: string | null
}

export type NotificationPage = {
  data: {
    items: NotificationItem[]
    page?: { nextCursor: string | null; hasMore: boolean }
    unreadCount?: number
  }
  unavailable?: Record<string, string>
}

export type AnnouncementAudience = 'organizations' | 'team_members' | 'public'
export type AnnouncementStatus = 'draft' | 'published'

export type Announcement = {
  announcementId: string
  title: string
  body: string
  audiences: AnnouncementAudience[]
  status: AnnouncementStatus
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

export type AnnouncementInput = Pick<Announcement, 'title' | 'body' | 'audiences' | 'status'>
