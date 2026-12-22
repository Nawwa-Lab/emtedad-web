import { request } from '@/services/http'
import type { QueryParams } from '@/services/http/request'
import type {
  AssignmentsViewResponse,
  ConversationListViewResponse,
  DashboardNetworkResponse,
  DashboardSectionResponse,
  DecisionInput,
  DecisionResult,
  ManagementMembersResponse,
  ManagementOrganizationsResponse,
  MyDraftsViewResponse,
  OfficeResponse,
  OperationsViewResponse,
  PersonalAsksViewResponse,
  QueueResponse,
  ShahamhamBalanceResponse,
  ShahamhamDetailsResponse,
  SupportTicket,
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

  getManagementQueue: (queue: string, query?: QueryParams) =>
    request<QueueResponse>(`${VIEWS_PREFIX}/management/queues/${encodeURIComponent(queue)}`, {
      query,
    }),

  submitQueueTicket: (queue: string, data: { message: string }) =>
    request<SupportTicket>(`${VIEWS_PREFIX}/management/queues/${encodeURIComponent(queue)}`, {
      method: 'POST',
      body: data,
    }),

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

  getConversations: (query?: QueryParams) =>
    request<ConversationListViewResponse>(`${VIEWS_PREFIX}/conversations`, { query }),

  getOperations: (query?: QueryParams) =>
    request<OperationsViewResponse>(`${VIEWS_PREFIX}/operations`, { query }),

  getPersonalAsks: (query?: QueryParams) =>
    request<PersonalAsksViewResponse>(`${VIEWS_PREFIX}/personal-asks`, { query }),

  getMyDrafts: (query?: QueryParams) =>
    request<MyDraftsViewResponse>(`${VIEWS_PREFIX}/my-drafts`, { query }),

  getAssignments: (orgId: string, query?: QueryParams) =>
    request<AssignmentsViewResponse>(
      `${VIEWS_PREFIX}/organizations/${encodeURIComponent(orgId)}/assignments`,
      { query },
    ),

  getDashboard: (section: string) =>
    request<DashboardSectionResponse>(`${VIEWS_PREFIX}/dashboard/${encodeURIComponent(section)}`),

  getDashboardNetwork: () => request<DashboardNetworkResponse>(`${VIEWS_PREFIX}/dashboard/network`),

  getShahamhamBalance: () =>
    request<ShahamhamBalanceResponse>(`${VIEWS_PREFIX}/balances/shahamham`),
}
