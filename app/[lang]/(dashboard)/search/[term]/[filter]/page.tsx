'use client'

import { buttonVariants } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { useSearch } from '@/hooks/useSearch'
import { Link } from '@/i18n/navigation'
import StarIcon from '@/icons/star.svg'
import TargetIcon from '@/icons/target.svg'
import { formatNumber } from '@/lib/utils'
import type { SearchResultItem } from '@/services/search/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { use } from 'react'
const searchFilters = ['all', 'namlya', 'khalli', 'request-board'] as const
type SearchFilter = (typeof searchFilters)[number]
function isSearchFilter(value: string): value is SearchFilter {
  return searchFilters.includes(value as SearchFilter)
}

function decodeTerm(term: string) {
  try {
    return decodeURIComponent(term)
  } catch {
    return term
  }
}

function ResultCard({ result }: { result: SearchResultItem }) {
  const t = useTranslations('search')
  const global = useTranslations('global')
  const locale = useLocale()
  const n = (value: number) => formatNumber(value, { locale, useGrouping: true })

  return (
    <article className="flex min-h-57.5 flex-col rounded-panel border-[3px] border-ink bg-surface p-6 shadow-[6px_6px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-1 hover:-rotate-[0.3deg] hover:shadow-[9px_11px_0] max-[520px]:min-h-0 max-[520px]:p-5">
      <div className="mb-3.5 flex items-center gap-2">
        <span
          className={cn(
            'w-fit rounded-full border-[2.5px] border-ink px-[15px] py-1.25 font-body text-[13px] font-bold',
            result.type === 'request_board'
              ? 'bg-red text-surface'
              : result.type === 'khalli'
                ? 'bg-gold text-ink'
                : 'bg-blue text-surface',
          )}
        >
          {t(`filters.${result.type === 'request_board' ? 'request-board' : result.type}`)}
        </span>
        {result.category && (
          <span className="rounded-full border-[2.5px] border-ink bg-paper px-[13px] py-1 font-body text-[12px] font-bold text-ink">
            {t(`categories.${result.category}`)}
          </span>
        )}
      </div>

      <h2 className="font-display text-[27px]/[1.3]">{result.title}</h2>
      {result.description && (
        <p className="mt-2.5 line-clamp-2 font-body text-[15.5px]/[1.85] font-medium text-soft">
          {result.description}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2.25 pt-4 font-body text-[14px] font-semibold text-soft">
        {result.provider && (
          <>
            <span className="grid size-8 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-paper font-display text-sm/[1] text-ink">
              {result.provider.name.charAt(0)}
            </span>
            <span>{result.provider.name}</span>
          </>
        )}
        {result.rating && (
          <span className="inline-flex items-center gap-1 rounded-full border-[2.5px] border-ink bg-gold px-2.5 py-0.5 font-body text-[12px] font-extrabold text-ink">
            <Image src={StarIcon} alt="" className="size-4" />
            {t(`ratings.${result.rating}`)}
          </span>
        )}
      </div>

      {(result.price !== null || result.href) && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2.5 border-t-[2.5px] border-dashed border-ink pt-3.75">
          {result.price !== null && (
            <span className="me-auto font-display text-[34px]/[1]">
              {n(result.price)}
              <small className="ms-1.25 text-base text-red">{global('currency')}</small>
            </span>
          )}
          <Link href={result.href} className={buttonVariants({ size: 'sm' })}>
            {t(result.type === 'request_board' ? 'actions.iHave' : 'actions.order')}
          </Link>
        </div>
      )}
    </article>
  )
}

export default function SearchPage({
  params,
}: {
  params: Promise<{ term: string; filter: string }>
}) {
  const { term, filter: rawFilter } = use(params)
  const decodedTerm = decodeTerm(term)
  const filter = isSearchFilter(rawFilter) ? rawFilter : 'all'
  const t = useTranslations('search')
  const locale = useLocale()
  const n = (value: number) => formatNumber(value, { locale, useGrouping: true })

  const { results, loading, loadingMore, hasMore, sentinelRef, counts } = useSearch(
    decodedTerm,
    filter,
  )

  const totalCount = counts.namlya + counts.khalli + counts.requestBoard
  const filterCounts: Record<string, number> = {
    all: totalCount,
    namlya: counts.namlya,
    khalli: counts.khalli,
    'request-board': counts.requestBoard,
  }

  return (
    <>
      <header className="mb-2 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1] font-normal max-[520px]:text-[40px]">
          {t('title')}
        </h1>
        <p className="pb-2.5 font-body text-[17px] font-medium text-soft">
          {t('summary', {
            term: decodedTerm,
            count: n(totalCount),
          })}
        </p>
      </header>

      <nav className="my-5 flex flex-wrap gap-2.25" aria-label={t('filtersLabel')}>
        {searchFilters.map((item) => (
          <Link
            key={item}
            href={`/search/${encodeURIComponent(decodedTerm)}/${item}`}
            aria-current={filter === item ? 'page' : undefined}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-surface px-4.5 py-2.25 font-body text-[14.5px] font-bold text-ink transition-[transform,box-shadow] hover:-translate-x-px hover:-translate-y-0.5 hover:shadow-[3px_3px_0] hover:shadow-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue',
              filter === item && 'bg-ink text-surface',
            )}
          >
            {t(`filters.${item}`)}
            <span
              className={cn(
                'grid min-w-5.5 place-items-center rounded-full bg-red px-1.5 py-0.5 text-[11px]/[1.4] text-surface',
                filter === item && 'bg-gold text-ink',
              )}
            >
              {n(filterCounts[item] ?? 0)}
            </span>
          </Link>
        ))}
      </nav>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="size-10 animate-spin rounded-full border-4 border-ink/20 border-t-ink" />
        </div>
      ) : results.length ? (
        <>
          <div className="grid gap-5 min-[761px]:grid-cols-2">
            {results.map((result) => (
              <ResultCard key={result.id} result={result} />
            ))}
          </div>
          {hasMore && (
            <div ref={sentinelRef} className="flex justify-center py-8">
              {loadingMore && (
                <div className="size-8 animate-spin rounded-full border-4 border-ink/20 border-t-ink" />
              )}
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={TargetIcon}
          title={
            filter !== 'all' ? t('filterEmpty.title') : t('empty.title', { term: decodedTerm })
          }
          description={filter !== 'all' ? t('filterEmpty.description') : t('empty.description')}
          action={
            filter !== 'all' ? (
              <Link
                href={`/search/${encodeURIComponent(decodedTerm)}/all`}
                className={buttonVariants()}
              >
                {t('filterEmpty.action')}
              </Link>
            ) : (
              <Link href="/alaesh-andak/request/create" className={buttonVariants()}>
                {t('empty.action')}
              </Link>
            )
          }
        />
      )}
    </>
  )
}
