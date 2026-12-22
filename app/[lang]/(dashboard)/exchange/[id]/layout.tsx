'use client'

import { buttonVariants } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { useUser } from '@/contexts/UserContext'
import MessageIcon from '@/icons/message.svg'
import { formatNumber } from '@/lib/utils'
import { officeHref } from '@/lib/utils/context'
import { exchangesApi } from '@/services/exchanges/api'
import { agreementsApi } from '@/services/agreements/api'
import type { ExchangeDetail, ExchangeSummary } from '@/services/exchanges/types'
import type { AgreementVersion } from '@/services/agreements/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { createContext, use, useContext, useEffect, useState, useTransition } from 'react'
import { ExchangeHeader } from './_components/exchange-header'
import { Link } from '@/i18n/navigation'

type ExchangeContextValue = {
  id: string
  exchange: ExchangeDetail | null
  summary: ExchangeSummary | null
  agreement: (AgreementVersion & { missingRequiredFields: string[] }) | null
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

export default function ExchangeLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const t = useTranslations('messages')
  const locale = useLocale()
  const pathname = usePathname()
  const { user } = useUser()

  const [exchange, setExchange] = useState<ExchangeDetail | null>(null)
  const [summary, setSummary] = useState<ExchangeSummary | null>(null)
  const [agreement, setAgreement] = useState<
    (AgreementVersion & { missingRequiredFields: string[] }) | null
  >(null)
  const [loaded, setLoaded] = useState(false)
  const [, startTransition] = useTransition()

  const load = () => {
    startTransition(async () => {
      try {
        const [ex, ag] = await Promise.all([exchangesApi.detail(id), agreementsApi.detail(id)])
        setExchange(ex.data)
        setSummary(ag.data.exchange)
        setAgreement(ag.data.agreement)
      } catch {
        // empty
      } finally {
        setLoaded(true)
      }
    })
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const me = user?.activeContext === 'org' && user.org ? user.org.organizationId : user?.uuid
  const side = summary?.provider.id === me ? 'provider' : 'recipient'
  const isManager = user?.activeContext !== 'org' || user?.role === 'org_admin'

  if (!loaded) {
    return <p className="py-12 text-center font-body text-[15px] text-soft">{t('loading')}</p>
  }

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
  const isRating = pathname.endsWith('/rating')

  const activeTab = pathname.includes('/agreement')
    ? 'agreement'
    : pathname.includes('/files')
      ? 'files'
      : 'conversation'

  const pendingAmendment = agreement?.amendment?.status === 'pending'

  const tabs = [
    { key: 'conversation', href: `${basePath}/conversation`, count: undefined },
    { key: 'agreement', href: `${basePath}/agreement`, count: pendingAmendment ? 1 : undefined },
    { key: 'files', href: `${basePath}/files`, count: undefined },
  ]

  return (
    <ExchangeContext value={{ id, exchange, summary, agreement, side, isManager, reload: load }}>
      <div>
        <ExchangeHeader summary={summary} agreement={agreement} exchange={exchange} />

        {!isRating && (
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
