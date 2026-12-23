export type EntityType = 'organization' | 'user'

export type DisplaySummary = {
  id: string | null
  type: EntityType
  name: string | null
  imageUrl: string | null
  headline: string | null
  city: string | null
}

export type ConversationCard = {
  conversationId: string | null
  exchangeId: string | null
  status: string | null
  market: string | null
  counterparty: DisplaySummary | null
  lastMessageAt: string | null
  unreadCount: number | null
  archivedAt: string | null
}

export type MessageKind = 'text' | 'link' | 'image' | 'file'

export type Message = {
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
}

export type ExchangeFile = {
  deliverableId: string | null
  fileName: string | null
  fileSize: number | null
  fileUrl: string | null
  uploadedBy: string | null
  uploadedAt: string | null
}

export type ConversationDetail = ConversationCard & {
  exchange: { offerId: string; offerTitle: string | null } | null
}

export type ConversationListResponse = { data: ConversationCard[] }

export type FileAttachment = ExchangeFile

export type MessagePage = { data: Message[]; nextCursor: string | null }

export type SendMessageInput = {
  clientMessageId: string
  kind?: MessageKind
  content?: string
  attachmentId?: string
}
