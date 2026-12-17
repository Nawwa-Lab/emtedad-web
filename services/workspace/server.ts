import 'server-only'

import { serverRequest } from '@/services/http/server'
import type { QueryParams } from '@/services/http/request'
import type {
  ManagementMembersResponse,
  ManagementOrganizationsResponse,
  OfficeResponse,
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
}
