import { request } from '@/services/http'
import type { QueryParams } from '@/services/http/request'
import type { PageCursor } from '@/services/workspace/types'
import type {
  AgreementDetail,
  AgreementVersion,
  DecisionsInput,
  EditProposalInput,
  ProposeInput,
  WithdrawInput,
} from './types'

function prefix(exchangeId: string) {
  return `/api/v1/exchanges/${encodeURIComponent(exchangeId)}/agreement`
}

export const agreementsApi = {
  detail: (exchangeId: string) => request<{ data: AgreementDetail }>(prefix(exchangeId)),

  history: (exchangeId: string, query?: QueryParams) =>
    request<{ data: { items: AgreementVersion[]; page: PageCursor } }>(
      `${prefix(exchangeId)}/history`,
      { query },
    ),

  propose: (exchangeId: string, data: ProposeInput) =>
    request<{ data: AgreementDetail }>(`${prefix(exchangeId)}/amendment`, {
      method: 'POST',
      body: data,
    }),

  editProposal: (exchangeId: string, data: EditProposalInput) =>
    request<{ data: AgreementDetail }>(`${prefix(exchangeId)}/amendment`, {
      method: 'PATCH',
      body: data,
    }),

  withdraw: (exchangeId: string, data: WithdrawInput) =>
    request<{ data: AgreementDetail }>(`${prefix(exchangeId)}/amendment/withdraw`, {
      method: 'PUT',
      body: data,
    }),

  decide: (exchangeId: string, data: DecisionsInput) =>
    request<{ data: AgreementDetail }>(`${prefix(exchangeId)}/amendment/decisions`, {
      method: 'PUT',
      body: data,
    }),
}
