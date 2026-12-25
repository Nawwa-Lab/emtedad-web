import { buttonVariants } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Link } from '@/i18n/navigation'
import { authServerApi } from '@/services/auth/server'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { RetryButton } from '../_components/retry-button'
import { StateCard } from '../_components/state-card'
import { checkToken, parseToken } from '../_components/token-check'
import { ResetPasswordForm } from './reset-password-form'

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const [{ token }, t] = await Promise.all([searchParams, getTranslations('resetPassword')])

  return (
    <Suspense
      fallback={<StateCard title={t('loadingTitle')} description={t('loadingDescription')} />}
    >
      <ResetPassword token={parseToken(token)} />
    </Suspense>
  )
}

async function ResetPassword({ token }: { token: string | null }) {
  const t = await getTranslations('resetPassword')
  const check = token ? await checkToken(authServerApi.previewResetPassword(token)) : null

  if (!token || !check || check.status === 'unavailable') {
    return (
      <StateCard
        title={t('unavailableTitle')}
        description={t('unavailableDescription')}
        action={
          <Link href="/forget-password" className={buttonVariants()}>
            {t('requestNewLink')}
          </Link>
        }
      />
    )
  }

  if (check.status === 'retry') {
    return (
      <StateCard
        title={t('retryTitle')}
        description={check.rateLimited ? t('rateLimitedDescription') : t('retryDescription')}
        action={<RetryButton>{t('retry')}</RetryButton>}
      />
    )
  }

  return (
    <div className="relative w-[min(470px,94vw)]">
      <Card>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>
        <ResetPasswordForm key={token} token={token}>
          <Link href="/login" className={buttonVariants({ variant: 'link', effect: 'flat' })}>
            {t('remembered')}
          </Link>
        </ResetPasswordForm>
      </Card>
    </div>
  )
}
