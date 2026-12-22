'use client'

import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { usePagedView } from '@/hooks/usePagedView'
import { Link } from '@/i18n/navigation'
import StarIcon from '@/icons/star.svg'
import { formatRelativeTime } from '@/lib/utils'
import { workspaceApi } from '@/services/workspace/api'
import type { PersonalAskStatus, PersonalAskView } from '@/services/workspace'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'

const ASK_STATUSES: PersonalAskStatus[] = [
  'pending',
  'in_progress',
  'completed',
  'released',
  'disputed',
  'cancelled',
]

type FilterKey = 'all' | PersonalAskStatus

const statusColor: Record<PersonalAskStatus, 'gold' | 'blue' | 'red' | 'surface'> = {
  pending: 'gold',
  in_progress: 'blue',
  completed: 'blue',
  released: 'blue',
  disputed: 'red',
  cancelled: 'surface',
}

const tabClass =
  'cursor-pointer rounded-full border-[2.5px] border-ink px-5 py-2.5 font-display text-[17px]/[1] transition-[background-color] duration-[120ms]'

function askHref(ask: PersonalAskView): string {
  return `/exchange/${ask.exchangeId}/conversation`
}

export default function PersonalRequestsPage() {
  const t = useTranslations('maktabPersonal')
  const locale = useLocale()
  const [filter, setFilter] = useState<FilterKey>('all')

  const { items, initialLoading, error, loadingMore, moreError, hasMore, sentinelRef, retry } =
    usePagedView<PersonalAskView>(['maktab', 'personal-asks', filter], (query) =>
      workspaceApi.getPersonalAsks({ ...query, status: filter === 'all' ? undefined : filter }),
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

      <div className="mb-5 flex items-start gap-3 rounded-panel border-3 border-ink bg-blue p-[19px_22px] text-surface shadow-[6px_6px_0] shadow-ink">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center opacity-70">
          <Image src={StarIcon} alt="" className="size-full" />
        </span>
        <p className="font-body text-[15px] font-medium leading-[1.8]">{t('personalNote')}</p>
      </div>

      <nav className="mt-3 mb-5 flex flex-wrap gap-2.5" role="tablist">
        {(['all', ...ASK_STATUSES] as FilterKey[]).map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={filter === key}
            onClick={() => setFilter(key)}
            className={cn(tabClass, filter === key ? 'bg-ink text-surface' : 'bg-surface text-ink')}
          >
            {key === 'all' ? t('filters.all') : t(`statuses.${key}`)}
          </button>
        ))}
      </nav>

      {initialLoading && (
        <p role="status" className="py-6 text-center font-body text-[14px] font-semibold text-soft">
          {t('loading')}
        </p>
      )}

      {error && !initialLoading && (
        <EmptyState
          icon={StarIcon}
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
        <EmptyState icon={StarIcon} title={t('empty')} description={t('emptyDescription')} />
      )}

      <div className="flex flex-col gap-4">
        {items.map((ask) => {
          const href = askHref(ask)
          const body = (
            <>
              <div className="flex flex-wrap items-start gap-3">
                <h3 className="flex-1 font-display text-[20px]/[1.3]">
                  {ask.listing?.title ?? t('untitledAsk')}
                </h3>
                <Badge color={statusColor[ask.status]} effect="flat" className="font-extrabold">
                  {t(`statuses.${ask.status}`)}
                </Badge>
              </div>

              <div className="font-body mt-2 flex flex-wrap items-center gap-3 text-[14.5px] font-medium text-soft">
                {ask.provider && (
                  <span className="inline-flex items-center gap-1.5">
                    {t('from')}
                    <Avatar size="sm" color="paper" effect="flat" className="border-2">
                      <AvatarImage src={ask.provider.imageUrl ?? ''} alt="" />
                      <AvatarFallback className="text-xs">
                        {(ask.provider.name ?? '?')[0]}
                      </AvatarFallback>
                    </Avatar>
                    <b className="text-ink">{ask.provider.name ?? t('unknownProvider')}</b>
                  </span>
                )}
                <time dateTime={ask.createdAt}>
                  {formatRelativeTime(ask.createdAt, { locale })}
                </time>
              </div>

              {ask.notes && (
                <p className="mt-2 font-body text-[14.5px] font-medium leading-[1.8] text-soft">
                  «{ask.notes}»
                </p>
              )}
            </>
          )

          return (
            <Link
              key={ask.exchangeId}
              href={href}
              className="rounded-panel border-3 border-ink bg-surface p-[20px_22px] no-underline shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] duration-[140ms] hover:-translate-x-0.5 hover:-translate-y-[3px] hover:shadow-[8px_9px_0] hover:shadow-ink"
            >
              {body}
            </Link>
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
