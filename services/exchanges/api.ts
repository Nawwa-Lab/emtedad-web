import { request } from '@/services/http'
import type {
  ApprovalInput,
  AssignmentInput,
  CreateExchangeInput,
  CreateExchangeResult,
  ExchangeDetail,
  ResourceInput,
  VersionRef,
  WorkInput,
} from './types'

const PREFIX = '/api/v1/exchanges'

export const exchangesApi = {
  create: (data: CreateExchangeInput) =>
    request<CreateExchangeResult>(PREFIX, { method: 'POST', body: data }),

  detail: (id: string) => request<{ data: ExchangeDetail }>(`${PREFIX}/${encodeURIComponent(id)}`),

  start: (id: string, v: VersionRef) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/start`, {
      method: 'PUT',
      body: v,
    }),

  assign: (id: string, data: AssignmentInput) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/assign`, {
      method: 'POST',
      body: data,
    }),

  reassign: (id: string, data: AssignmentInput) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/reassign`, {
      method: 'PUT',
      body: data,
    }),

  addMilestone: (id: string, data: WorkInput) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/milestones`, {
      method: 'POST',
      body: data,
    }),

  addResource: (id: string, data: ResourceInput) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/resource`, {
      method: 'POST',
      body: data,
    }),

  complete: (id: string, data?: WorkInput) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/complete`, {
      method: 'PUT',
      body: data,
    }),

  return: (id: string, data: { notes: string; evidence?: string[] }) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/return`, {
      method: 'PUT',
      body: data,
    }),

  cancel: (id: string) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/cancel`, { method: 'PUT' }),

  dispute: (id: string) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/dispute`, { method: 'POST' }),

  release: (id: string, data?: ApprovalInput) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/release`, {
      method: 'PUT',
      body: data ?? {},
    }),

  close: (id: string, data?: ApprovalInput) =>
    request<unknown>(`${PREFIX}/${encodeURIComponent(id)}/close`, {
      method: 'PUT',
      body: data ?? {},
    }),
}
