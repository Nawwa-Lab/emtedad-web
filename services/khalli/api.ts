import { request } from '@/services/http'
import type { KhalliOfferDetail } from './types'

const ENDPOINT_PREFIX = '/api/v1/khalli'

export type CreateKhalliOfferInput = {
  title: string
  description?: string
  category: 'human_service' | 'material_resource' | 'activity'
  shahamhamValue?: number
  audience?: 'org' | 'member' | 'public'
  activitySubtype?: 'workshop' | 'course' | 'program' | 'event'
  pricingMode?: 'paid' | 'free'
  hours?: number
  hourlyRate?: number
  instructorHours?: number
  capacity?: number
  durationMode?: 'open' | 'fixed'
  duration?: number
  durationUnit?: 'hours' | 'days' | 'sessions'
  startsAt?: string
  endsAt?: string
  registrationDeadline?: string
  scheduleText?: string
  tags?: string[]
}

export type UpdateKhalliOfferInput = Partial<CreateKhalliOfferInput>

export const khalliApi = {
  offerDetail: (id: string) =>
    request<{ data: KhalliOfferDetail }>(`${ENDPOINT_PREFIX}/offers/${encodeURIComponent(id)}`),
  createOffer: (data: CreateKhalliOfferInput) =>
    request<unknown>(`${ENDPOINT_PREFIX}/offers`, { method: 'POST', body: data }),
  updateOffer: (id: string, data: UpdateKhalliOfferInput) =>
    request<unknown>(`${ENDPOINT_PREFIX}/offers/${id}`, { method: 'PUT', body: data }),
  unpublishOffer: (id: string) =>
    request<unknown>(`${ENDPOINT_PREFIX}/offers/${id}`, { method: 'DELETE' }),
  register: (activityId: string) =>
    request<unknown>(`${ENDPOINT_PREFIX}/activities/${activityId}/register`, { method: 'POST' }),
  cancelRegistration: (activityId: string) =>
    request<unknown>(`${ENDPOINT_PREFIX}/activities/${activityId}/cancel-registration`, {
      method: 'POST',
    }),
  markAttendance: (activityId: string, registrationId: string) =>
    request<unknown>(
      `${ENDPOINT_PREFIX}/activities/${activityId}/participants/${registrationId}/attendance`,
      { method: 'POST' },
    ),
  markAbsence: (activityId: string, registrationId: string) =>
    request<unknown>(
      `${ENDPOINT_PREFIX}/activities/${activityId}/participants/${registrationId}/absence`,
      { method: 'POST' },
    ),
  uploadOfferImages: (id: string, formData: FormData) =>
    request<unknown>(`/api/v1/marketplace/offers/${encodeURIComponent(id)}/images`, {
      method: 'POST',
      body: formData,
    }),
}
