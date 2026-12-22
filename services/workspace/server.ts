import 'server-only'

import { serverRequest } from '@/services/http/server'
import type { QueryParams } from '@/services/http/request'
import type {
  AssignmentsViewResponse,
  ConversationListViewResponse,
  DashboardNetworkResponse,
  DashboardSectionResponse,
  ManagementMembersResponse,
  ManagementOrganizationsResponse,
  MyDraftsViewResponse,
  OfficeResponse,
  OperationsViewResponse,
  PersonalAsksViewResponse,
  QueueResponse,
  ShahamhamBalanceResponse,
  ShahamhamDetailsResponse,
  TeamResponse,
} from './types'

const VIEWS_PREFIX = '/api/v1/views'

export const workspaceServerApi = {
  getTeam: (organizationId: string, query?: QueryParams) =>
    serverRequest<TeamResponse>(
      `${VIEWS_PREFIX}/organizations/${encodeURIComponent(organizationId)}/team`,
      { query },
    ),

  getAdmins: (organizationId: string, query?: QueryParams) =>
    serverRequest<TeamResponse>(
      `${VIEWS_PREFIX}/organizations/${encodeURIComponent(organizationId)}/admins`,
      { query },
    ),

  getOffice: (kind: string) =>
    serverRequest<OfficeResponse>(`${VIEWS_PREFIX}/offices/${encodeURIComponent(kind)}`),

  getShahamhamDetails: () =>
    serverRequest<ShahamhamDetailsResponse>(`${VIEWS_PREFIX}/offices/shahamham`),

  getManagementOrganizations: (query?: QueryParams) =>
    serverRequest<ManagementOrganizationsResponse>(`${VIEWS_PREFIX}/management/organizations`, {
      query,
    }),

  getManagementMembers: (query?: QueryParams) =>
    serverRequest<ManagementMembersResponse>(`${VIEWS_PREFIX}/management/members`, { query }),

  getManagementQueue: (queue: string, query?: QueryParams) =>
    serverRequest<QueueResponse>(`${VIEWS_PREFIX}/management/queues/${encodeURIComponent(queue)}`, {
      query,
    }),

  getConversations: (query?: QueryParams) =>
    serverRequest<ConversationListViewResponse>(`${VIEWS_PREFIX}/conversations`, { query }),

  getOperations: (query?: QueryParams) =>
    serverRequest<OperationsViewResponse>(`${VIEWS_PREFIX}/operations`, { query }),

  getPersonalAsks: (query?: QueryParams) =>
    serverRequest<PersonalAsksViewResponse>(`${VIEWS_PREFIX}/personal-asks`, { query }),

  getMyDrafts: (query?: QueryParams) =>
    serverRequest<MyDraftsViewResponse>(`${VIEWS_PREFIX}/my-drafts`, { query }),

  getAssignments: (orgId: string, query?: QueryParams) =>
    serverRequest<AssignmentsViewResponse>(
      `${VIEWS_PREFIX}/organizations/${encodeURIComponent(orgId)}/assignments`,
      { query },
    ),

  getDashboard: (section: string) =>
    serverRequest<DashboardSectionResponse>(
      `${VIEWS_PREFIX}/dashboard/${encodeURIComponent(section)}`,
    ),

  getDashboardNetwork: () =>
    serverRequest<DashboardNetworkResponse>(`${VIEWS_PREFIX}/dashboard/network`),

  getShahamhamBalance: () =>
    serverRequest<ShahamhamBalanceResponse>(`${VIEWS_PREFIX}/balances/shahamham`),
}
