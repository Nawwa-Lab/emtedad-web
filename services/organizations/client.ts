import { request } from '@/services/http'

const PREFIX = '/api/v1/organizations'

export const organizationClientApi = {
  promoteMember: (orgId: string, membershipId: string) =>
    request<{ message: string }>(
      `${PREFIX}/${encodeURIComponent(orgId)}/members/${encodeURIComponent(membershipId)}/role`,
      { method: 'PUT' },
    ),

  demoteMember: (orgId: string, membershipId: string) =>
    request<{ message: string }>(
      `${PREFIX}/${encodeURIComponent(orgId)}/members/${encodeURIComponent(membershipId)}/demote`,
      { method: 'PUT' },
    ),

  removeMember: (orgId: string, membershipId: string) =>
    request<{ message: string }>(
      `${PREFIX}/${encodeURIComponent(orgId)}/members/${encodeURIComponent(membershipId)}`,
      { method: 'DELETE' },
    ),

  update: (orgId: string, data: Record<string, unknown>) =>
    request<{ message: string }>(`${PREFIX}/${encodeURIComponent(orgId)}`, {
      method: 'PUT',
      body: data,
    }),

  uploadLogo: (orgId: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<{ logoUrl: string }>(`${PREFIX}/${encodeURIComponent(orgId)}/logo`, {
      method: 'POST',
      body: form,
    })
  },

  uploadCover: (orgId: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<{ coverImageUrl: string }>(`${PREFIX}/${encodeURIComponent(orgId)}/cover`, {
      method: 'POST',
      body: form,
    })
  },
}
