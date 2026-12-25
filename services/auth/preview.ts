import type { InvitationPreview, ResetPasswordPreview } from './types'

export function parseInvitationPreview(value: unknown): InvitationPreview {
  if (!value || typeof value !== 'object') throw new Error('Invalid invitation preview response')

  const preview = value as Record<string, unknown>
  if (preview.valid === false && preview.reason === 'INVALID_OR_UNAVAILABLE') {
    return { valid: false, reason: preview.reason }
  }

  const invitee = preview.invitee as Record<string, unknown> | undefined
  const organization = preview.organization as Record<string, unknown> | null | undefined
  const validOrganization =
    (preview.type === 'organization' && organization === null) ||
    (preview.type === 'member' &&
      organization !== null &&
      typeof organization === 'object' &&
      typeof organization.id === 'string' &&
      typeof organization.name === 'string')

  if (
    preview.valid !== true ||
    (preview.type !== 'organization' && preview.type !== 'member') ||
    !invitee ||
    typeof invitee.email !== 'string' ||
    typeof invitee.fullName !== 'string' ||
    typeof preview.expiresAt !== 'string' ||
    !validOrganization
  ) {
    throw new Error('Invalid invitation preview response')
  }

  return value as InvitationPreview
}

export function parseResetPasswordPreview(value: unknown): ResetPasswordPreview {
  if (!value || typeof value !== 'object') throw new Error('Invalid reset preview response')

  const preview = value as Record<string, unknown>
  if (preview.valid === false && preview.reason === 'INVALID_OR_UNAVAILABLE') {
    return { valid: false, reason: preview.reason }
  }
  if (preview.valid === true && typeof preview.expiresAt === 'string') {
    return { valid: true, expiresAt: preview.expiresAt }
  }

  throw new Error('Invalid reset preview response')
}
