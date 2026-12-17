import { request } from '@/services/http'
import type { QueryParams } from '@/services/http/request'
import type {
  DecisionInput,
  DecisionResult,
  ManagementMembersResponse,
  ManagementOrganizationsResponse,
  OfficeResponse,
  ShahamhamDetailsResponse,
  TeamResponse,
} from './types'

const VIEWS_PREFIX = '/api/v1/views'

export const workspaceApi = {
  getTeam: (organizationId: string, query?: QueryParams) =>
    request<TeamResponse>(
      `${VIEWS_PREFIX}/organizations/${encodeURIComponent(organizationId)}/team`,
      { query },
    ),

  getAdmins: (organizationId: string, query?: QueryParams) =>
    request<TeamResponse>(
      `${VIEWS_PREFIX}/organizations/${encodeURIComponent(organizationId)}/admins`,
      { query },
    ),

  getOffice: (kind: string) =>
    request<OfficeResponse>(`${VIEWS_PREFIX}/offices/${encodeURIComponent(kind)}`),

  getShahamhamDetails: () => request<ShahamhamDetailsResponse>(`${VIEWS_PREFIX}/offices/shahamham`),

  getManagementOrganizations: (query?: QueryParams) =>
    request<ManagementOrganizationsResponse>(`${VIEWS_PREFIX}/management/organizations`, { query }),

  getManagementMembers: (query?: QueryParams, signal?: AbortSignal) =>
    request<ManagementMembersResponse>(`${VIEWS_PREFIX}/management/members`, { query, signal }),

  resendInvitation: (invitationId: string) =>
    request<{ invitationId: string; email: string; expiresAt: string }>(
      `/api/v1/invitations/${encodeURIComponent(invitationId)}/resend`,
      { method: 'POST' },
    ),

  withdrawInvitation: (invitationId: string) =>
    request<{ message: string }>(`/api/v1/invitations/${encodeURIComponent(invitationId)}`, {
      method: 'DELETE',
    }),

  suspendOrganization: (organizationId: string) =>
    request<{ message: string }>(
      `/api/v1/organizations/${encodeURIComponent(organizationId)}/suspend`,
      { method: 'POST' },
    ),

  reactivateOrganization: (organizationId: string) =>
    request<{ message: string }>(
      `/api/v1/organizations/${encodeURIComponent(organizationId)}/reactivate`,
      { method: 'POST' },
    ),

  memberDecision: (accountId: string, action: 'suspend' | 'reactivate', data: DecisionInput) =>
    request<DecisionResult>(
      `${VIEWS_PREFIX}/management/members/${encodeURIComponent(accountId)}/${action}`,
      {
        method: 'PUT',
        body: data,
      },
    ),
}
