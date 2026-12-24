import 'server-only'

import type { QueryParams } from '@/services/http/request'
import { serverRequest } from '@/services/http/server'
import type { ExchangeSummary } from '@/services/exchanges/types'
import type { MessageView, PageCursor } from '@/services/workspace/types'
import type {
  ConversationDetail,
  ConversationListResponse,
  ExchangeFile,
  FileAttachment,
  Message,
  MessagePage,
} from './types'

const EXCHANGES_PREFIX = '/api/v1/exchanges'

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

  exchangeMessages: (exchangeId: string, query?: QueryParams) =>
    serverRequest<{ data: { items: MessageView[]; page: PageCursor; exchange: ExchangeSummary } }>(
      `${EXCHANGES_PREFIX}/${encodeURIComponent(exchangeId)}/messages`,
      { query },
    ),

  exchangeFiles: (exchangeId: string, query?: QueryParams) =>
    serverRequest<{ data: { items: ExchangeFile[]; page: PageCursor; exchange: ExchangeSummary } }>(
      `${EXCHANGES_PREFIX}/${encodeURIComponent(exchangeId)}/files`,
      { query },
    ),
}
