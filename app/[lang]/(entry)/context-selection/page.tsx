import { redirect } from '@/i18n/navigation'
import { canSwitchContext, getReturnTo } from '@/lib/utils/context'
import type { CurrentUserProfile } from '@/services/auth/types'
import { serverRequest } from '@/services/http/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { ContextSelectionForm } from './context-selection-form'

export default async function ContextSelectionPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string | string[] }>
}) {
  const [{ redirect: returnTo }, { account }, locale, t] = await Promise.all([
    searchParams,
    serverRequest<CurrentUserProfile>('/api/v1/users/me'),
    getLocale(),
    getTranslations('contextSelection'),
  ])

  if (!canSwitchContext(account.role)) redirect({ href: '/', locale })

  return (
    <div className="relative w-[min(760px,100%)] text-center">
      <h1 className="font-display font-bold text-[clamp(30px,4.6vw,42px)]/[1.3]">{t('title')}</h1>
      <p className="font-body font-medium text-[16.5px] text-soft mt-2 mb-7">{t('subtitle')}</p>

      <ContextSelectionForm
        activeContext={account.activeContext}
        returnTo={getReturnTo(returnTo)}
      />
    </div>
  )
}
