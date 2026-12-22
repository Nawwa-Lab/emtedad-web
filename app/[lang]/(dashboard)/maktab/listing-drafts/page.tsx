'use client'

import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { usePagedView } from '@/hooks/usePagedView'
import { Link } from '@/i18n/navigation'
import StarIcon from '@/icons/star.svg'
import { formatRelativeTime } from '@/lib/utils'
import { workspaceApi } from '@/services/workspace/api'
import type { DraftStatus, DraftView } from '@/services/workspace'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'

const DRAFT_STATUSES: DraftStatus[] = ['draft', 'pending', 'approved', 'rejected']

type FilterKey = 'all' | DraftStatus

const statusColor: Record<DraftStatus, 'paper' | 'gold' | 'tint'> = {
  draft: 'paper',
  pending: 'gold',
  approved: 'gold',
  rejected: 'tint',
}

const tabClass =
  'cursor-pointer rounded-full border-[2.5px] border-ink px-5 py-2.5 font-display text-[17px]/[1] transition-[background-color] duration-[120ms]'

/** Namliya drafts open their edit page; khalli drafts have no inline editor yet. */
function editHref(draft: DraftView): string | null {
  return draft.market === 'namlya' ? `/namliya/drafts/${draft.draftId}/edit` : null
}

function publishedHref(draft: DraftView): string | null {
  if (!draft.publishedOfferId) return null
  if (draft.market === 'khalli_khales') return `/khalli-khales/offers/${draft.publishedOfferId}`
  return draft.category === 'material_resource'
    ? `/namliya/resource-offers/${draft.publishedOfferId}`
    : `/namliya/service-offers/${draft.publishedOfferId}`
}

export default function ListingDraftsPage() {
  const t = useTranslations('maktabDrafts')
  const locale = useLocale()
  const [filter, setFilter] = useState<FilterKey>('all')

  const { items, initialLoading, error, loadingMore, moreError, hasMore, sentinelRef, retry } =
    usePagedView<DraftView>(['maktab', 'my-drafts', filter], (query) =>
      workspaceApi.getMyDrafts({ ...query, status: filter === 'all' ? undefined : filter }),
    )

  const marketLabel = (market: string | null) =>
    market ? t(`markets.${market}` as 'markets.namlya') : ''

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
        <p className="font-body text-[15px] font-medium leading-[1.8]">{t('ownerNote')}</p>
      </div>

      <nav className="mt-3 mb-5 flex flex-wrap gap-2.5" role="tablist">
        {(['all', ...DRAFT_STATUSES] as FilterKey[]).map((key) => (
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
        {items.map((draft) => {
          const edit = editHref(draft)
          const published = publishedHref(draft)
          return (
            <article
              key={draft.draftId}
              className="rounded-panel border-3 border-ink bg-surface p-[20px_22px] shadow-[5px_5px_0] shadow-ink"
            >
              <div className="flex flex-wrap items-start gap-3">
                <h3 className="flex-1 font-display text-[20px]/[1.3]">{draft.title}</h3>
                <Badge color={statusColor[draft.status]} effect="flat" className="font-extrabold">
                  {t(`statuses.${draft.status}`)}
                </Badge>
              </div>

              <div className="font-body mt-2 flex flex-wrap items-center gap-2.5 text-[14.5px] font-medium text-soft">
                <span className="rounded-full border-[2.5px] border-ink bg-blue px-3 py-0.5 text-[13px] font-bold text-surface">
                  {t(`categories.${draft.category}` as 'categories.human_service')}
                </span>
                {draft.market && <span>{marketLabel(draft.market)}</span>}
                <time dateTime={draft.createdAt}>
                  {formatRelativeTime(draft.createdAt, { locale })}
                </time>
              </div>

              {draft.status === 'rejected' && draft.rejectionReason && (
                <p className="mt-3 rounded-card border-[2.5px] border-dashed border-red bg-paper p-[11px_14px] font-body text-[14px] font-semibold text-ink">
                  {t('rejectionReason', { reason: draft.rejectionReason })}
                </p>
              )}

              {(edit || published) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {edit && (
                    <Link
                      href={edit}
                      className="font-body rounded-full border-[2.5px] border-ink bg-surface px-[15px] py-[6px] text-[13px] font-extrabold no-underline shadow-[2px_2px_0] shadow-ink hover:bg-gold"
                    >
                      {t('edit')}
                    </Link>
                  )}
                  {published && (
                    <Link
                      href={published}
                      className="font-body rounded-full border-[2.5px] border-ink bg-surface px-[15px] py-[6px] text-[13px] font-extrabold no-underline shadow-[2px_2px_0] shadow-ink hover:bg-gold"
                    >
                      {t('viewOffer')}
                    </Link>
                  )}
                </div>
              )}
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

      <div className="mt-4 flex items-start gap-[13px] rounded-card border-[2.5px] border-dashed border-ink bg-paper p-[15px_18px]">
        <span className="grid h-[30px] w-7 shrink-0 place-items-center opacity-50">
          <Image src={StarIcon} alt="" className="size-full" />
        </span>
        <p className="font-body text-[14.5px] font-semibold leading-[1.85] text-soft">
          {t('bottomNote')}
        </p>
      </div>
    </RoleRouteGuard>
  )
}
