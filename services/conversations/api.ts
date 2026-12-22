import { request } from '@/services/http'
import type { PageCursor } from '@/services/workspace/types'
import type { ExchangeSummary } from '@/services/exchanges/types'
import type { MessageView } from '@/services/workspace/types'
import type { ExchangeFile, Message, SendMessageInput } from './types'

const PREFIX = '/api/v1/exchanges'

export const conversationsApi = {
  messages: (exchangeId: string, query?: { limit?: number; cursor?: string }) =>
    request<{ data: { items: MessageView[]; page: PageCursor; exchange: ExchangeSummary } }>(
      `${PREFIX}/${encodeURIComponent(exchangeId)}/messages`,
      { query },
    ),

  sendMessage: (exchangeId: string, data: SendMessageInput) =>
    request<{ data: { exchange: ExchangeSummary; message: Message } }>(
      `${PREFIX}/${encodeURIComponent(exchangeId)}/messages`,
      { method: 'POST', body: data },
    ),

  markRead: (exchangeId: string, conversationId: string, sequence: string) =>
    request<unknown>(
      `${PREFIX}/${encodeURIComponent(exchangeId)}/conversations/${encodeURIComponent(conversationId)}/read`,
      { method: 'PUT', body: { sequence } },
    ),

  files: (exchangeId: string, query?: { limit?: number; cursor?: string }) =>
    request<{ data: { items: ExchangeFile[]; page: PageCursor; exchange: ExchangeSummary } }>(
      `${PREFIX}/${encodeURIComponent(exchangeId)}/files`,
      { query },
    ),

  uploadFile: (exchangeId: string, formData: FormData) =>
    request<{ data: { exchange: ExchangeSummary; file: ExchangeFile } }>(
      `${PREFIX}/${encodeURIComponent(exchangeId)}/files`,
      { method: 'POST', body: formData },
    ),

  downloadFileUrl: (exchangeId: string, fileId: string) =>
    `${PREFIX}/${encodeURIComponent(exchangeId)}/files/${encodeURIComponent(fileId)}/download`,
}
