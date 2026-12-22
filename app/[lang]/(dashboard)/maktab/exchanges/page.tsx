'use client'

import { ExchangeStatusBadge } from '@/components/ExchangeStatusBadge'
import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { usePagedView } from '@/hooks/usePagedView'
import { Link } from '@/i18n/navigation'
import TargetIcon from '@/icons/target.svg'
import { formatNumber, formatRelativeTime } from '@/lib/utils'
import { workspaceApi } from '@/services/workspace/api'
import type { ExchangeStatus, OperationView } from '@/services/workspace'
import { cn } from 'cn'
import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'

const EXCHANGE_STATUSES: ExchangeStatus[] = [
  'pending',
  'in_progress',
  'completed',
  'released',
  'disputed',
  'cancelled',
]

type FilterKey = 'all' | ExchangeStatus

const filterClass =
  'font-body cursor-pointer rounded-full border-[2.5px] border-ink px-4 py-1.5 text-[14px] font-bold transition-colors'

export default function ExchangesPage() {
  const t = useTranslations('maktabExchanges')
  const tStatus = useTranslations('global.exchangeStatuses')
  const locale = useLocale()
  const [filter, setFilter] = useState<FilterKey>('all')

  const { items, initialLoading, error, loadingMore, moreError, hasMore, sentinelRef, retry } =
    usePagedView<OperationView>(['maktab', 'operations', filter], (query) =>
      workspaceApi.getOperations({ ...query, status: filter === 'all' ? undefined : filter }),
    )

  return (
    <RoleRouteGuard roles={['team_worker']}>
      <Link
        href="/maktab"
        className="font-body mb-4 inline-flex items-center gap-2 text-[15px] font-bold text-ink no-underline hover:text-red"
      >
        <span className="grid h-8 w-8 place-items-center rounded-lg border-[2.5px] border-ink bg-paper">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M9 4l8 8-8 8" />
          </svg>
        </span>
        {t('back')}
      </Link>

      <div className="mb-2 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1]">{t('title')}</h1>
        <p className="font-body pb-2.5 text-[17px] font-medium text-soft">{t('subtitle')}</p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {(['all', ...EXCHANGE_STATUSES] as FilterKey[]).map((key) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              filterClass,
              filter === key ? 'bg-ink text-surface' : 'bg-surface text-ink hover:bg-gold',
            )}
          >
            {key === 'all' ? t('filters.all') : tStatus(key)}
          </button>
        ))}
      </div>

      {initialLoading && (
        <p role="status" className="py-6 text-center font-body text-[14px] font-semibold text-soft">
          {t('loading')}
        </p>
      )}

      {error && !initialLoading && (
        <EmptyState
          icon={TargetIcon}
          title={t('errorTitle')}
          description={t('error')}
          action={
            <Button type="button" onClick={retry}>
              {t('retry')}
            </Button>
          }
        />
      )}

      {!initialLoading && !error && items.length === 0 && (
        <EmptyState icon={TargetIcon} title={t('empty')} description={t('emptyDescription')} />
      )}

      <div className="flex flex-col gap-4">
        {items.map((op) => {
          const card = (
            <>
              <div className="flex flex-wrap items-start gap-3">
                <h3 className="flex-1 font-display text-[22px]/[1.3]">
                  {op.listing?.title ?? t('untitledOperation')}
                </h3>
                {op.status && <ExchangeStatusBadge status={op.status} />}
              </div>

              <div className="font-body mt-2.5 flex flex-wrap items-center gap-2.5 text-[14.5px] font-semibold text-soft">
                {op.recipient && (
                  <span className="inline-flex items-center gap-1.5">
                    {t('counterparty')}
                    <Avatar size="sm" color="paper" effect="flat" className="border-2">
                      <AvatarImage src={op.recipient.imageUrl ?? ''} alt="" />
                      <AvatarFallback className="text-xs">
                        {(op.recipient.name ?? '?')[0]}
                      </AvatarFallback>
                    </Avatar>
                    <b className="text-ink">{op.recipient.name ?? t('unknownParty')}</b>
                  </span>
                )}
                {op.allocatedHours != null && (
                  <>
                    <span className="h-[18px] w-[3px] shrink-0 rounded-[2px] bg-ink/[0.22]" />
                    <span>
                      {t('hours', { hours: formatNumber(op.allocatedHours, { locale }) })}
                    </span>
                  </>
                )}
                {op.createdAt && (
                  <>
                    <span className="h-[18px] w-[3px] shrink-0 rounded-[2px] bg-ink/[0.22]" />
                    <time dateTime={op.createdAt}>
                      {formatRelativeTime(op.createdAt, { locale })}
                    </time>
                  </>
                )}
              </div>
            </>
          )

          return op.exchangeId ? (
            <Link
              key={op.exchangeId}
              href={`/exchange/${op.exchangeId}/conversation`}
              className="rounded-panel border-3 border-ink bg-surface p-[20px_22px] no-underline shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] duration-[140ms] hover:-translate-x-0.5 hover:-translate-y-[3px] hover:shadow-[8px_9px_0] hover:shadow-ink"
            >
              {card}
            </Link>
          ) : (
            <article
              key={op.offerId ?? op.createdAt}
              className="rounded-panel border-3 border-ink bg-surface p-[20px_22px] shadow-[5px_5px_0] shadow-ink"
            >
              {card}
            </article>
          )
        })}

        {hasMore && (
          <div ref={sentinelRef} className="flex justify-center py-4">
            {loadingMore && (
              <span role="status" className="font-body text-[13px] font-semibold text-soft">
                {t('loadingMore')}
              </span>
            )}
            {moreError && !loadingMore && (
              <Button type="button" size="sm" onClick={retry}>
                {t('retry')}
              </Button>
            )}
          </div>
        )}
      </div>
    </RoleRouteGuard>
  )
}
