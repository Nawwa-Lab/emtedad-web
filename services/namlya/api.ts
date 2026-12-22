import { request } from '@/services/http'
import type {
  NamlyaCreateOfferInput,
  NamlyaDraftDetailResponse,
  NamlyaOffer,
  NamlyaOfferDetail,
} from './types'

const ENDPOINT_PREFIX = '/api/v1/namlya'

export const namlyaApi = {
  detail: (id: string) =>
    request<NamlyaOfferDetail>(`${ENDPOINT_PREFIX}/offers/${encodeURIComponent(id)}`),
  create: (data: NamlyaCreateOfferInput) =>
    request<NamlyaOffer>(`${ENDPOINT_PREFIX}/offers`, { method: 'POST', body: data }),
  update: (id: string, data: Partial<NamlyaCreateOfferInput>) =>
    request<NamlyaOffer>(`${ENDPOINT_PREFIX}/offers/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: data,
    }),
  unpublish: (id: string) =>
    request<void>(`${ENDPOINT_PREFIX}/offers/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  createDraft: (data: NamlyaCreateOfferInput) =>
    request<NamlyaDraftDetailResponse>(`${ENDPOINT_PREFIX}/drafts`, {
      method: 'POST',
      body: data,
    }),
  submitDraft: (id: string) =>
    request<unknown>(`${ENDPOINT_PREFIX}/drafts/${encodeURIComponent(id)}/submit`, {
      method: 'POST',
    }),
  approveDraft: (id: string, revision: number) =>
    request<NamlyaOffer>(`${ENDPOINT_PREFIX}/drafts/${encodeURIComponent(id)}/approve`, {
      method: 'POST',
      body: { revision },
    }),
  rejectDraft: (id: string, reason: string) =>
    request<unknown>(`${ENDPOINT_PREFIX}/drafts/${encodeURIComponent(id)}/reject`, {
      method: 'POST',
      body: { reason },
    }),
  deleteDraft: (id: string) =>
    request<void>(`${ENDPOINT_PREFIX}/drafts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  updateDraft: (id: string, data: Partial<NamlyaCreateOfferInput>) =>
    request<unknown>(`${ENDPOINT_PREFIX}/drafts/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: data,
    }),
  uploadOfferImages: (id: string, formData: FormData) =>
    request<unknown>(`/api/v1/marketplace/offers/${encodeURIComponent(id)}/images`, {
      method: 'POST',
      body: formData,
    }),
  uploadDraftImages: (id: string, formData: FormData) =>
    request<unknown>(`/api/v1/marketplace/drafts/${encodeURIComponent(id)}/images`, {
      method: 'POST',
      body: formData,
    }),
}
