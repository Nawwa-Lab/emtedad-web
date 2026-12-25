import { buttonVariants } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import type { InvitationType } from '@/services/auth'
import { authServerApi } from '@/services/auth/server'
import { getTranslations } from 'next-intl/server'
import { Suspense, type ReactNode } from 'react'
import { RetryButton } from '../../_components/retry-button'
import { StateCard } from '../../_components/state-card'
import { checkToken, parseToken } from '../../_components/token-check'
import type { ValidPreview } from './invite-fields'

type InvitationCheckProps = {
  type: InvitationType
  token: string | null
  children: (invitation: { token: string; preview: ValidPreview }) => ReactNode
}

/** Checks the invitation on the server and renders the signup form only for a usable link. */
export async function InvitationPage({
  type,
  searchParams,
  children,
}: Omit<InvitationCheckProps, 'token'> & {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const [{ token }, t] = await Promise.all([searchParams, getTranslations('inviteSignup')])

  return (
    <Suspense
      fallback={<StateCard title={t('loadingTitle')} description={t('loadingDescription')} />}
    >
      <InvitationCheck type={type} token={parseToken(token)}>
        {children}
      </InvitationCheck>
    </Suspense>
  )
}

async function InvitationCheck({ type, token, children }: InvitationCheckProps) {
  const t = await getTranslations('inviteSignup')
  const check = token ? await checkToken(authServerApi.previewInvitation(type, token)) : null

  if (check?.status === 'retry') {
    return (
      <StateCard
        title={t('retryTitle')}
        description={check.rateLimited ? t('rateLimitedDescription') : t('retryDescription')}
        action={<RetryButton>{t('retry')}</RetryButton>}
      />
    )
  }

  if (!token || check?.status !== 'valid' || check.preview.type !== type) {
    return (
      <StateCard
        title={t('unavailableTitle')}
        description={t('unavailableDescription')}
        action={
          <Link href="/login" className={buttonVariants()}>
            {t('login')}
          </Link>
        }
      />
    )
  }

  return children({ token, preview: check.preview })
}
