import 'server-only'

import { serverRequest } from '@/services/http/server'
import { cache } from 'react'
import { parseInvitationPreview, parseResetPasswordPreview } from './preview'
import type { CurrentUserProfile, InvitationType, PendingInvitationItem } from './types'

/** Loads the signed-in user once per page render, however many components ask for it. */
export const getCurrentUser = cache(() => serverRequest<CurrentUserProfile>('/api/v1/users/me'))

export const authServerApi = {
  previewResetPassword: (token: string) =>
    serverRequest<unknown>('/api/v1/auth/reset-password/preview', {
      method: 'POST',
      cache: 'no-store',
      body: { token },
    }).then(parseResetPasswordPreview),
  previewInvitation: (type: InvitationType, token: string) =>
    serverRequest<unknown>('/api/v1/invitations/preview', {
      method: 'POST',
      cache: 'no-store',
      body: { type, token },
    }).then(parseInvitationPreview),
  listTeamInvitations: () =>
    serverRequest<{ items: PendingInvitationItem[] }>('/api/v1/invitations/team'),
}
