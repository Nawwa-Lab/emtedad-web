import 'server-only'

import { serverRequest } from '@/services/http/server'
import type { QueryParams } from '@/services/http/request'
import type {
  ConversationDetail,
  ConversationListResponse,
  FileAttachment,
  Message,
  MessagePage,
} from './types'

const PREFIX = '/api/v1/conversations'

export const conversationsServerApi = {
  list: (query?: QueryParams) => serverRequest<ConversationListResponse>(PREFIX, { query }),

  detail: (id: string) =>
    serverRequest<{ data: ConversationDetail }>(`${PREFIX}/${encodeURIComponent(id)}`),

  messages: (id: string, query?: QueryParams) =>
    serverRequest<MessagePage>(`${PREFIX}/${encodeURIComponent(id)}/messages`, { query }),

  message: (id: string, messageId: string) =>
    serverRequest<{ data: Message }>(
      `${PREFIX}/${encodeURIComponent(id)}/messages/${encodeURIComponent(messageId)}`,
    ),

  files: (id: string) =>
    serverRequest<{ data: FileAttachment[] }>(`${PREFIX}/${encodeURIComponent(id)}/files`),
}
