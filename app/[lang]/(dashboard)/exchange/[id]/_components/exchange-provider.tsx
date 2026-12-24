'use client'

import { buttonVariants } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import MessageIcon from '@/icons/message.svg'
import { formatNumber } from '@/lib/utils'
import { officeHref } from '@/lib/utils/context'
import type { AgreementVersion } from '@/services/agreements/types'
import type { ExchangeDetail, ExchangeSummary } from '@/services/exchanges/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from 'next/navigation'
import { createContext, useContext } from 'react'
import { ExchangeHeader } from './exchange-header'

type Agreement = AgreementVersion & { missingRequiredFields: string[] }

type ExchangeContextValue = {
  id: string
  exchange: ExchangeDetail | null
  summary: ExchangeSummary | null
  agreement: Agreement | null
  side: 'provider' | 'recipient'
  isManager: boolean
  reload: () => void
}

const ExchangeContext = createContext<ExchangeContextValue>({
  id: '',
  exchange: null,
  summary: null,
  agreement: null,
  side: 'recipient',
  isManager: false,
  reload: () => {},
})

export function useExchange() {
  return useContext(ExchangeContext)
}

const ctabClass =
  'relative inline-flex rounded-full border-[2.5px] border-ink bg-surface px-6 py-[11px] font-display text-[20px]/[1] text-ink shadow-[4px_4px_0] shadow-ink transition hover:translate-x-px hover:translate-y-px hover:bg-gold hover:shadow-[2px_2px_0] no-underline'

export function ExchangeProvider({
  id,
  exchange,
  summary,
  agreement,
  children,
}: {
  id: string
  exchange: ExchangeDetail | null
  summary: ExchangeSummary | null
  agreement: Agreement | null
  children: React.ReactNode
}) {
  const t = useTranslations('messages')
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useUser()

  const me = user?.activeContext === 'org' && user.org ? user.org.organizationId : user?.uuid
  const side = summary?.provider.id === me ? 'provider' : 'recipient'
  const isManager = user?.activeContext !== 'org' || user?.role === 'org_admin'

  if (!summary) {
    return (
      <EmptyState
        icon={MessageIcon}
        title={t('unavailableTitle')}
        description={t('unavailableDescription')}
        action={
          <Link
            href={officeHref('/maktab/messages', user)}
            className={buttonVariants({ size: 'sm' })}
          >
            {t('backToMessages')}
          </Link>
        }
      />
    )
  }

  const basePath = `/exchange/${id}`
  const isStandalone = pathname.endsWith('/rating') || pathname.endsWith('/agreement/proposal')

  const activeTab = pathname.includes('/agreement')
    ? 'agreement'
    : pathname.includes('/files')
      ? 'files'
      : 'conversation'

  const pendingAmendment = agreement?.amendment?.status === 'pending'

  const tabs = [
    { key: 'conversation', href: `${basePath}/chat`, count: undefined },
    { key: 'agreement', href: `${basePath}/agreement`, count: pendingAmendment ? 1 : undefined },
    { key: 'files', href: `${basePath}/files`, count: undefined },
  ]

  return (
    <ExchangeContext
      value={{ id, exchange, summary, agreement, side, isManager, reload: router.refresh }}
    >
      <div>
        {!isStandalone && (
          <ExchangeHeader summary={summary} agreement={agreement} exchange={exchange} />
        )}

        {!isStandalone && (
          <div role="tablist" aria-label={t('tabs.label')} className="mb-5 flex flex-wrap gap-2.5">
            {tabs.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                role="tab"
                aria-selected={activeTab === tab.key}
                className={cn(ctabClass, activeTab === tab.key && 'bg-red text-surface')}
              >
                {t(`tabs.${tab.key}`)}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="absolute -top-[11px] -start-[11px] inline-flex h-6 min-w-6 items-center justify-center rounded-full border-[2.5px] border-ink bg-red px-1.5 text-[13px] font-extrabold leading-none text-surface">
                    {formatNumber(tab.count, { locale })}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}

        {children}
      </div>
    </ExchangeContext>
  )
}
