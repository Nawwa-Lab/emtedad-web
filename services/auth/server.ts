import 'server-only'

import { serverRequest } from '@/services/http/server'
import { parseInvitationPreview, parseResetPasswordPreview } from './preview'
import type { InvitationType } from './types'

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
}
