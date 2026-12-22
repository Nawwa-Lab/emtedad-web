'use client'

import { MaktabOfficeNav } from '@/components/MaktabOfficeNav'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { useFavourites } from '@/hooks/useFavourites'
import { Link } from '@/i18n/navigation'
import CirclesIcon from '@/icons/circles.svg'
import PlantIcon from '@/icons/plant.svg'
import StarIcon from '@/icons/star.svg'
import { formatNumber, formatRelativeTime } from '@/lib/utils'
import type { Favourite, FavouriteBoardListing, FavouriteListing } from '@/services/favourites'
import { cn } from 'cn'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'

type Market = 'namlya' | 'khalli_khales'
type FilterKey = 'all' | Market | 'board_request'

const marketIcons: Record<Market, React.ReactNode> = {
  namlya: <Image src={CirclesIcon} alt="" className="size-4" />,
  khalli_khales: <Image src={PlantIcon} alt="" className="size-4" />,
}

const marketChipBg: Record<Market, string> = {
  namlya: 'bg-blue text-surface',
  khalli_khales: 'bg-gold text-ink',
}

const chipBase =
  'font-body relative cursor-pointer rounded-full border-[2.5px] border-ink px-[18px] py-[9px] text-[14.5px] font-bold transition-[transform,box-shadow] duration-[120ms] hover:-translate-x-px hover:-translate-y-0.5 hover:shadow-[3px_3px_0] hover:shadow-ink'

function offerHref(listing: NonNullable<FavouriteListing>): string {
  if (listing.market === 'khalli_khales') return `/khalli-khales/offers/${listing.offerId}`
  return listing.kind === 'human_service'
    ? `/namliya/service-offers/${listing.offerId}`
    : `/namliya/resource-offers/${listing.offerId}`
}

function boardListingHref(listing: NonNullable<FavouriteBoardListing>): string {
  return `/alaesh-andak/request/${listing.listingId}`
}

function favouriteMarket(fav: Favourite): Market | 'board_request' | null {
  if (fav.type === 'board_request') return 'board_request'
  return (fav.listing?.market as Market) ?? null
}

function favouriteTargetId(fav: Favourite): string | null {
  if (fav.type === 'board_request') return fav.boardListing?.listingId ?? null
  return fav.listing?.offerId ?? null
}

export default function SavedPage() {
  const t = useTranslations('maktabSaved')
  const tGlobal = useTranslations('global')
  const locale = useLocale()
  const [filter, setFilter] = useState<FilterKey>('all')
  const [selected, setSelected] = useState<Favourite | null>(null)
  const { favourites, loading, loadingMore, hasMore, sentinelRef, removing, remove } =
    useFavourites()

  const number = (value: number) => formatNumber(value, { locale })

  const marketLabel = (market: Market) => t(`filters.${market}`)

  const durationText = (listing: NonNullable<FavouriteListing>) => {
    if (listing.duration == null) return null
    const unit = listing.durationUnit ?? 'hours'
    return `${number(listing.duration)} ${tGlobal(`durationUnits.${unit}`)}`
  }

  const priceText = (listing: NonNullable<FavouriteListing>) =>
    number(listing.shahamhamValue ?? listing.totalShahamhamValue)

  const filtered =
    filter === 'all' ? favourites : favourites.filter((fav) => favouriteMarket(fav) === filter)

  const counts: Record<FilterKey, number> = {
    all: favourites.length,
    namlya: favourites.filter((fav) => favouriteMarket(fav) === 'namlya').length,
    khalli_khales: favourites.filter((fav) => favouriteMarket(fav) === 'khalli_khales').length,
    board_request: favourites.filter((fav) => fav.type === 'board_request').length,
  }

  const selectedListing = selected?.listing ?? null
  const selectedBoard = selected?.boardListing ?? null
  const selectedTargetId = selected ? favouriteTargetId(selected) : null

  return (
    <>
      <div className="flex flex-wrap items-end gap-5 mb-2">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1]">{t('title')}</h1>
        <p className="font-body pb-2.5 text-[17px] font-medium text-soft">{t('subtitle')}</p>
      </div>

      <MaktabOfficeNav active="saved" />

      <div className="mb-6 flex flex-wrap gap-2.5">
        {(['all', 'namlya', 'khalli_khales', 'board_request'] as FilterKey[]).map((key) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(chipBase, filter === key ? 'bg-ink text-surface' : 'bg-surface text-ink')}
          >
            {t(`filters.${key}`)}
            <span
              className={cn(
                'absolute -top-2.5 -start-2.5 grid min-w-[24px] place-items-center rounded-full border-[2.5px] border-ink px-1.5 font-body text-[13px] font-extrabold leading-none shadow-[2px_2px_0] shadow-ink',
                filter === key ? 'bg-ink text-surface' : 'bg-red text-surface',
              )}
              style={{ height: 24 }}
            >
              {number(counts[key])}
            </span>
          </button>
        ))}
      </div>

      {loading && (
        <p className="py-10 text-center font-body text-[14.5px] font-semibold text-soft">
          {t('loading')}
        </p>
      )}

      {!loading && favourites.length === 0 && (
        <EmptyState icon={StarIcon} title={t('emptyTitle')} description={t('emptyDescription')} />
      )}

      {!loading && favourites.length > 0 && filtered.length === 0 && (
        <EmptyState
          icon={StarIcon}
          title={t('emptyFilterTitle')}
          description={t('emptyFilterDescription')}
        />
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((favourite) => {
          const listing = favourite.listing
          const board = favourite.boardListing
          const tid = favouriteTargetId(favourite)
          const isRemoving = tid ? removing.has(tid) : false
          return (
            <article
              key={favourite.favouriteId}
              className="relative flex min-h-[300px] flex-col rounded-panel border-3 border-ink bg-surface p-6 shadow-[6px_6px_0] shadow-ink transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[9px_11px_0] hover:shadow-ink"
            >
              <button
                onClick={() => setSelected(favourite)}
                className="absolute top-3.5 end-3.5 z-[2] grid h-[42px] w-[42px] cursor-pointer place-items-center rounded-xl border-[2.5px] border-ink bg-paper shadow-[3px_3px_0] shadow-ink transition-[transform,box-shadow,background-color] duration-[120ms] hover:translate-x-px hover:translate-y-px hover:bg-gold hover:shadow-[1px_1px_0]"
                aria-label={t('expandLabel')}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1A1714"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M9 4H4v5M15 20h5v-5M4 4l6.5 6.5M20 20l-6.5-6.5" />
                </svg>
              </button>

              {favourite.type === 'board_request' && board ? (
                <>
                  <span className="font-body mb-3.5 inline-flex self-start items-center gap-2 rounded-full border-[2.5px] border-ink bg-red px-3.5 py-[5px] text-[13.5px] font-bold text-surface">
                    {t('boardRequest')}
                  </span>
                  <h3 className="pe-12 font-display text-[28px]/[1.3]">{board.title}</h3>
                  {board.description && (
                    <p className="font-body mt-2.5 line-clamp-2 text-base font-medium text-soft leading-[1.85]">
                      {board.description}
                    </p>
                  )}
                  <div className="font-body mt-auto flex flex-wrap items-center gap-2.5 pt-4 text-[14.5px] font-semibold text-soft">
                    <Avatar size="sm" color="paper" effect="flat" className="border-[2.5px]">
                      {board.requester?.imageUrl && <AvatarImage src={board.requester.imageUrl} />}
                      <AvatarFallback className="text-sm">
                        {(board.requester?.name ?? '?')[0]}
                      </AvatarFallback>
                    </Avatar>
                    {t('requester', { name: board.requester?.name ?? t('unknownProvider') })}
                  </div>
                </>
              ) : listing ? (
                <>
                  <span
                    className={cn(
                      'font-body mb-3.5 inline-flex self-start items-center gap-2 rounded-full border-[2.5px] border-ink px-3.5 py-[5px] text-[13.5px] font-bold',
                      marketChipBg[listing.market],
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-surface p-0.5">
                      {marketIcons[listing.market]}
                    </span>
                    {marketLabel(listing.market)}
                  </span>

                  <h3 className="pe-12 font-display text-[28px]/[1.3]">{listing.title}</h3>
                  {listing.description && (
                    <p className="font-body mt-2.5 line-clamp-2 text-base font-medium text-soft leading-[1.85]">
                      {listing.description}
                    </p>
                  )}

                  <div className="font-body mt-auto flex flex-wrap items-center gap-2.5 pt-4 text-[14.5px] font-semibold text-soft">
                    <Avatar size="sm" color="paper" effect="flat" className="border-[2.5px]">
                      {listing.provider?.imageUrl && (
                        <AvatarImage src={listing.provider.imageUrl} />
                      )}
                      <AvatarFallback className="text-sm">
                        {(listing.provider?.name ?? '?')[0]}
                      </AvatarFallback>
                    </Avatar>
                    {listing.provider?.name ?? t('unknownProvider')}
                    {durationText(listing) && (
                      <span className="font-body rounded-full border-[2.5px] border-ink bg-paper px-[13px] py-1 text-[13.5px] font-bold text-ink">
                        {durationText(listing)}
                      </span>
                    )}
                    {listing.status === 'unpublished' && (
                      <Badge color="paper" size="sm" effect="flat">
                        {t('unpublished')}
                      </Badge>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="pe-12 font-display text-[28px]/[1.3]">{t('unavailableTitle')}</h3>
                  <p className="font-body mt-2.5 text-base font-medium text-soft leading-[1.85]">
                    {t('unavailableDescription')}
                  </p>
                  <div className="mt-auto" />
                </>
              )}

              <div className="font-body mt-4 flex flex-wrap items-center gap-2.5 border-t-[2.5px] border-dashed border-ink/[0.28] pt-4 text-[14.5px] font-bold">
                <Avatar size="sm" color="paper" effect="flat" className="border-[2.5px]">
                  {favourite.savedBy?.imageUrl && <AvatarImage src={favourite.savedBy.imageUrl} />}
                  <AvatarFallback className="text-sm">
                    {(favourite.savedBy?.name ?? '?')[0]}
                  </AvatarFallback>
                </Avatar>
                {t('savedBy', { name: favourite.savedBy?.name ?? t('unknownProvider') })}
                <span className="font-semibold text-soft">
                  · {formatRelativeTime(favourite.savedAt, { locale })}
                </span>
              </div>

              {favourite.type === 'board_request' && board ? (
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5 border-t-[2.5px] border-dashed border-ink pt-[15px]">
                  {board.offeredValue != null && (
                    <span className="block flex-1 min-w-0">
                      <span className="font-display text-[34px]/[1] tabular-nums">
                        {number(board.offeredValue)}
                      </span>
                      <small className="ms-1.5 text-base font-display text-red">
                        {t('currency')}
                      </small>
                    </span>
                  )}
                  <Link
                    href={boardListingHref(board)}
                    className={cn(
                      buttonVariants({ variant: 'primary', size: 'sm' }),
                      'no-underline',
                    )}
                  >
                    {t('open')}
                  </Link>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="bg-surface"
                    loading={isRemoving}
                    disabled={isRemoving}
                    onClick={() => tid && void remove(tid)}
                  >
                    {t('remove')}
                  </Button>
                </div>
              ) : listing ? (
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5 border-t-[2.5px] border-dashed border-ink pt-[15px]">
                  <span className="block flex-1 min-w-0">
                    <span className="font-display text-[34px]/[1] tabular-nums">
                      {priceText(listing)}
                    </span>
                    <small className="ms-1.5 text-base font-display text-red">
                      {t('currency')}
                    </small>
                    {listing.hasExternalVat14Percent && (
                      <span className="font-body mt-[5px] block text-[12.5px] font-semibold text-soft leading-[1.6]">
                        {t('vat')}
                      </span>
                    )}
                  </span>
                  <Link
                    href={offerHref(listing)}
                    className={cn(
                      buttonVariants({ variant: 'primary', size: 'sm' }),
                      'no-underline',
                    )}
                  >
                    {t('open')}
                  </Link>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="bg-surface"
                    loading={isRemoving}
                    disabled={isRemoving}
                    onClick={() => tid && void remove(tid)}
                  >
                    {t('remove')}
                  </Button>
                </div>
              ) : null}
            </article>
          )
        })}
      </div>

      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-4">
          {loadingMore && (
            <span className="font-body text-[13px] font-semibold text-soft">
              {t('loadingMore')}
            </span>
          )}
        </div>
      )}

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      >
        {selected && (
          <DialogContent closeLabel={t('close')}>
            <DialogHeader>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {selected.type === 'board_request' ? (
                  <span className="font-body inline-flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-red px-3.5 py-[5px] text-[13px] font-bold text-surface">
                    {t('boardRequest')}
                  </span>
                ) : selectedListing ? (
                  <span
                    className={cn(
                      'font-body inline-flex items-center gap-2 rounded-full border-[2.5px] border-ink px-3.5 py-[5px] text-[13px] font-bold',
                      marketChipBg[selectedListing.market],
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-surface p-0.5">
                      {marketIcons[selectedListing.market]}
                    </span>
                    {marketLabel(selectedListing.market)}
                  </span>
                ) : null}
                {selectedListing?.tags.map((tag) => (
                  <Badge key={tag.tagId} color="blue" size="sm" effect="flat">
                    {tag.name}
                  </Badge>
                ))}
              </div>
              <DialogTitle className="pe-14">
                {selectedBoard?.title ?? selectedListing?.title ?? t('unavailableTitle')}
              </DialogTitle>
              <DialogDescription>
                {selectedBoard?.description ??
                  selectedListing?.description ??
                  t('unavailableDescription')}
              </DialogDescription>
            </DialogHeader>

            {selected.type === 'board_request' && selectedBoard ? (
              <>
                <div className="mb-5 grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
                  {selectedBoard.offeredValue != null && (
                    <div className="rounded-card border-[2.5px] border-ink bg-paper p-4">
                      <div className="font-body text-[13px] font-bold text-soft">
                        {t('facts.value')}
                      </div>
                      <div className="mt-1.5 font-display text-[22px]/[1.3] tabular-nums">
                        {number(selectedBoard.offeredValue)} {t('currency')}
                      </div>
                    </div>
                  )}
                  <div className="rounded-card border-[2.5px] border-ink bg-paper p-4">
                    <div className="font-body text-[13px] font-bold text-soft">
                      {t('facts.status')}
                    </div>
                    <div className="mt-1.5 font-display text-[22px]/[1.3]">
                      {t(
                        `request${selectedBoard.status[0].toUpperCase()}${selectedBoard.status.slice(1)}` as 'requestActive',
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 border-t-3 border-dashed border-ink pt-5">
                  <div className="flex items-center gap-3.5 rounded-card border-[2.5px] border-ink bg-paper p-[14px_18px]">
                    <Avatar size="default" color="gold">
                      {selectedBoard.requester?.imageUrl && (
                        <AvatarImage src={selectedBoard.requester.imageUrl} />
                      )}
                      <AvatarFallback>{(selectedBoard.requester?.name ?? '?')[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <b className="font-display text-[22px]/[1]">
                        {selectedBoard.requester?.name ?? t('unknownProvider')}
                      </b>
                    </div>
                  </div>
                </div>
              </>
            ) : selectedListing ? (
              <>
                <div className="mb-5 grid grid-cols-3 gap-3.5 max-md:grid-cols-1">
                  <div className="rounded-card border-[2.5px] border-ink bg-paper p-4">
                    <div className="font-body text-[13px] font-bold text-soft">
                      {t('facts.value')}
                    </div>
                    <div className="mt-1.5 font-display text-[22px]/[1.3] tabular-nums">
                      {priceText(selectedListing)} {t('currency')}
                    </div>
                  </div>
                  <div className="rounded-card border-[2.5px] border-ink bg-paper p-4">
                    <div className="font-body text-[13px] font-bold text-soft">
                      {t('facts.availability')}
                    </div>
                    <div className="mt-1.5 font-display text-[22px]/[1.3]">
                      {durationText(selectedListing) ?? t('facts.flexible')}
                    </div>
                  </div>
                  <div className="rounded-card border-[2.5px] border-ink bg-paper p-4">
                    <div className="font-body text-[13px] font-bold text-soft">
                      {t('facts.status')}
                    </div>
                    <div className="mt-1.5 font-display text-[22px]/[1.3]">
                      {selectedListing.status === 'active' ? t('published') : t('unpublished')}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t-3 border-dashed border-ink pt-5">
                  <div className="flex items-center gap-3.5 rounded-card border-[2.5px] border-ink bg-paper p-[14px_18px]">
                    <Avatar size="default" color="gold">
                      {selectedListing.provider?.imageUrl && (
                        <AvatarImage src={selectedListing.provider.imageUrl} />
                      )}
                      <AvatarFallback>{(selectedListing.provider?.name ?? '?')[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <b className="font-display text-[22px]/[1]">
                        {selectedListing.provider?.name ?? t('unknownProvider')}
                      </b>
                      {(selectedListing.provider?.headline || selectedListing.provider?.city) && (
                        <p className="font-body mt-1 text-[13px] font-semibold text-soft">
                          {[selectedListing.provider?.headline, selectedListing.provider?.city]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : null}

            <div className="mt-6.5 flex flex-wrap gap-3 border-t-3 border-dashed border-ink pt-5">
              {(selectedListing || selectedBoard) && selectedTargetId && (
                <>
                  <Link
                    href={
                      selectedBoard ? boardListingHref(selectedBoard) : offerHref(selectedListing!)
                    }
                    className={cn(
                      buttonVariants({ variant: 'primary', size: 'sm' }),
                      'no-underline',
                    )}
                    onClick={() => setSelected(null)}
                  >
                    {t('open')}
                  </Link>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="bg-surface"
                    loading={removing.has(selectedTargetId)}
                    disabled={removing.has(selectedTargetId)}
                    onClick={() => {
                      setSelected(null)
                      void remove(selectedTargetId)
                    }}
                  >
                    {t('remove')}
                  </Button>
                </>
              )}
              <Button type="button" variant="outline" size="sm" onClick={() => setSelected(null)}>
                {t('close')}
              </Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
