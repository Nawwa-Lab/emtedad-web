import { request } from '@/services/http'
import type {
  AcceptInvitationInput,
  AuthMessage,
  ChangePasswordInput,
  ContextSwitchInput,
  ContextSwitchResult,
  CurrentUserProfile,
  ForgotPasswordInput,
  InvitationRegistrationResult,
  InviteOrganizationInput,
  InviteTeamWorkerInput,
  IssuedInvitation,
  LoginInput,
  PendingInvitationItem,
  RegisterOrganizationInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from './types'

const ENDPOINT_PREFIX = '/api/v1/auth'

export const authApi = {
  login: (data: LoginInput) =>
    request<AuthMessage>(`${ENDPOINT_PREFIX}/login`, { method: 'POST', body: data }),
  logout: () => request<void>(`${ENDPOINT_PREFIX}/logout`, { method: 'POST' }),
  getCurrentUser: () => request<CurrentUserProfile>('/api/v1/users/me'),
  forgotPassword: (data: ForgotPasswordInput) =>
    request<AuthMessage>(`${ENDPOINT_PREFIX}/forgot-password`, { method: 'POST', body: data }),
  resetPassword: (data: ResetPasswordInput) =>
    request<AuthMessage>(`${ENDPOINT_PREFIX}/reset-password`, { method: 'POST', body: data }),
  acceptInvitation: (data: AcceptInvitationInput) =>
    request<InvitationRegistrationResult>(`${ENDPOINT_PREFIX}/accept-invite`, {
      method: 'POST',
      body: data,
    }),
  registerOrganization: (data: RegisterOrganizationInput) =>
    request<InvitationRegistrationResult>(`${ENDPOINT_PREFIX}/org-register`, {
      method: 'POST',
      body: data,
    }),
  inviteTeamWorker: (data: InviteTeamWorkerInput) =>
    request<IssuedInvitation>(`${ENDPOINT_PREFIX}/invite`, { method: 'POST', body: data }),
  inviteOrganization: (data: InviteOrganizationInput) =>
    request<{ invitationId: string; targetEmail: string; expiresAt: string }>(
      '/api/v1/invitations',
      {
        method: 'POST',
        body: data,
      },
    ).then(({ invitationId, targetEmail, expiresAt }) => ({
      invitationId,
      email: targetEmail,
      expiresAt,
    })),
  switchContext: (data: ContextSwitchInput) =>
    request<ContextSwitchResult>(`${ENDPOINT_PREFIX}/context-switch`, {
      method: 'PUT',
      body: data,
    }),
  updateProfile: (data: UpdateProfileInput) =>
    request<AuthMessage>('/api/v1/users/me', { method: 'PUT', body: data }),
  uploadProfilePhoto: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<{ profilePhotoUrl: string }>('/api/v1/users/me/photo', {
      method: 'POST',
      body: form,
    })
  },
  changePassword: (data: ChangePasswordInput) =>
    request<AuthMessage>('/api/v1/users/password/change', { method: 'POST', body: data }),
  listTeamInvitations: () =>
    request<{ items: PendingInvitationItem[] }>('/api/v1/invitations/team'),
  withdrawTeamInvitation: (invitationId: string) =>
    request<{ message: string }>(`/api/v1/invitations/team/${invitationId}`, { method: 'DELETE' }),
  resendTeamInvitation: (invitationId: string) =>
    request<IssuedInvitation>(`/api/v1/invitations/team/${invitationId}/resend`, {
      method: 'POST',
    }),
  validateUsername: (username: string) =>
    request<{ available: boolean; username: string }>(
      `/api/v1/users/username/validate?username=${encodeURIComponent(username)}`,
    ),
}
