'use client'

import { ExchangeStatusBadge } from '@/components/ExchangeStatusBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { EmptyState } from '@/components/ui/empty-state'
import { useUser } from '@/contexts/UserContext'
import { useConversations } from '@/hooks/useConversations'
import { useFavourites } from '@/hooks/useFavourites'
import { type OfficeTab, useOfficeTab } from '@/hooks/useOfficeTab'
import { Link } from '@/i18n/navigation'
import MessageIcon from '@/icons/message.svg'
import StarIcon from '@/icons/star.svg'
import { formatNumber, formatRelativeTime } from '@/lib/utils'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import type { FavouriteBoardListing, FavouriteListing } from '@/services/favourites'
import { CommunityBalances } from './community-balances'
import { NotificationsPane } from './notifications-pane'
import { ReviewsPane } from './reviews-pane'

function offerHref(listing: NonNullable<FavouriteListing>): string {
  if (listing.market === 'khalli_khales') return `/khalli-khales/offers/${listing.offerId}`
  return listing.kind === 'human_service'
    ? `/namliya/service-offers/${listing.offerId}`
    : `/namliya/resource-offers/${listing.offerId}`
}

function boardListingHref(listing: NonNullable<FavouriteBoardListing>): string {
  return `/alaesh-andak/request/${listing.listingId}`
}

export function CommunityOffice() {
  const t = useTranslations('maktabCommunity')
  const tMessages = useTranslations('messages')
  const tSaved = useTranslations('maktabSaved')
  const locale = useLocale()
  const { user } = useUser()
  const [tab, setTab] = useOfficeTab()
  const { conversations, loading, loadingMore, hasMore, sentinelRef } = useConversations(
    tab === 'messages',
  )
  const {
    favourites,
    loading: favLoading,
    loadingMore: favLoadingMore,
    hasMore: favHasMore,
    sentinelRef: favSentinelRef,
  } = useFavourites(tab === 'saved')
  const number = (v: number) => formatNumber(v, { locale })

  return (
    <>
      {/* page header */}
      <div className="mb-0 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1]">{t('title')}</h1>
        <p className="font-body pb-2.5 text-[17px] font-medium text-soft">{t('subtitle')}</p>
      </div>

      {/* profile card — .pf */}
      <div className="mb-6 flex flex-wrap items-center gap-[18px] rounded-panel border-3 border-ink bg-surface p-[22px_26px] shadow-[6px_6px_0] shadow-ink">
        <span className="grid size-16 shrink-0 place-items-center rounded-full border-3 border-ink bg-gold font-display text-[28px]/[1] shadow-[3px_3px_0] shadow-ink">
          {user?.first?.[0] ?? 'ر'}
        </span>
        <div className="min-w-[180px] flex-1">
          <b className="block font-display text-[27px]/[1.2]">
            {user?.first ? `${user.first} ${user.last ?? ''}`.trim() : 'رنا فتحي'}
          </b>
          <p className="font-body mt-[5px] text-[14px] font-semibold leading-[1.7] text-soft">
            {t('memberSince')}
          </p>
        </div>
        <div className="ms-auto flex flex-wrap gap-2.5">
          {user && (
            <Link
              href={`/member/${user.uuid}`}
              className="font-body inline-flex items-center gap-[7px] rounded-full border-[2.5px] border-ink bg-surface px-[15px] py-[6px] text-[13px] font-extrabold no-underline shadow-[2px_2px_0] shadow-ink hover:bg-gold"
            >
              {t('publicProfile')}
            </Link>
          )}
        </div>
      </div>

      {/* tab nav — .subnav .sn */}
      <nav className="mb-[26px] flex flex-wrap gap-2.5" role="tablist">
        {(['balances', 'messages', 'notifications', 'reviews', 'saved'] as OfficeTab[]).map(
          (key) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={cn(
                'font-body cursor-pointer rounded-full border-[2.5px] border-ink px-[19px] py-[9px] text-[14.5px] font-extrabold shadow-[3px_3px_0] shadow-ink transition-[transform,box-shadow] duration-[120ms] hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0] hover:shadow-ink',
                tab === key ? 'bg-ink text-surface' : 'bg-surface text-ink',
              )}
            >
              {t(`tabs.${key}`)}
            </button>
          ),
        )}
      </nav>

      {/* ─── Balances pane ─── */}
      {tab === 'balances' && <CommunityBalances />}

      {/* ─── Messages pane — .mrow ─── */}
      {tab === 'messages' && (
        <div className="flex flex-col">
          {!loading && conversations.length === 0 && (
            <EmptyState
              icon={MessageIcon}
              title={t('noMessages')}
              description={t('emptyDescription')}
            />
          )}
          {conversations.map((conv) => (
            <Link
              key={conv.conversationId}
              href={
                conv.exchangeId
                  ? `/exchange/${conv.exchangeId}/conversation`
                  : `/maktab/messages/${conv.conversationId}`
              }
              className={cn(
                'mb-[14px] flex items-center gap-[14px] rounded-panel border-3 border-ink p-[17px_20px] no-underline shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] duration-[140ms] hover:translate-x-[-2px] hover:translate-y-[-3px] hover:shadow-[8px_9px_0] hover:shadow-ink',
                conv.unreadCount ? 'bg-gold' : 'bg-surface',
              )}
            >
              <Avatar className="size-11 shadow-[2px_2px_0] shadow-ink">
                {conv.counterparty?.imageUrl && <AvatarImage src={conv.counterparty.imageUrl} />}
                <AvatarFallback className="text-[19px]">
                  {(conv.counterparty?.name ?? '?')[0]}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <b className="min-w-0 truncate font-body text-[16px]/[1.4] font-extrabold">
                    {conv.counterparty?.name ?? t('unknown')}
                  </b>
                  {conv.status && <ExchangeStatusBadge status={conv.status} />}
                </div>
                {conv.exchangeTitle && (
                  <span className="font-body mt-0.5 block truncate text-[12.5px] font-semibold text-soft">
                    {tMessages('regarding', {
                      subject: conv.exchangeTitle,
                      value: number(conv.shahamhamValue ?? 0),
                    })}
                  </span>
                )}
                {conv.lastMessageContent && (
                  <p className="font-body mt-1 truncate text-[14px]/[1.6] font-medium text-soft">
                    {conv.lastMessageContent}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-[7px]">
                {(conv.unreadCount ?? 0) > 0 && (
                  <span className="grid h-6 min-w-6 place-items-center rounded-full border-[2.5px] border-ink bg-red px-[7px] font-display text-[13px]/[1] text-surface">
                    {conv.unreadCount! > 9
                      ? `${formatNumber(9, { locale })}+`
                      : formatNumber(conv.unreadCount!, { locale })}
                  </span>
                )}
                {conv.lastMessageAt && (
                  <span className="font-body whitespace-nowrap text-[12.5px] font-semibold text-soft">
                    {formatRelativeTime(conv.lastMessageAt, { locale })}
                  </span>
                )}
              </div>
            </Link>
          ))}
          {hasMore && (
            <div ref={sentinelRef} className="flex justify-center py-4">
              {loadingMore && (
                <span className="font-body text-[13px] font-semibold text-soft">
                  {tMessages('loading')}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── Notifications pane — .nrow ─── */}
      {tab === 'notifications' && <NotificationsPane />}

      {/* ─── Reviews pane — .seals + .nrow ─── */}
      {tab === 'reviews' && <ReviewsPane sides={['recipient', 'provider']} />}

      {/* ─── Saved/Favourites pane — .row2 ─── */}
      {tab === 'saved' && (
        <div className="flex flex-col">
          {!favLoading && favourites.length === 0 && (
            <EmptyState
              icon={StarIcon}
              title={t('fav.empty')}
              description={t('fav.emptyDescription')}
            />
          )}
          {favourites.map((item) => {
            const board = item.boardListing
            const listing = item.listing
            const href =
              item.type === 'board_request' && board
                ? boardListingHref(board)
                : listing
                  ? offerHref(listing)
                  : null
            if (!href) {
              return (
                <div
                  key={item.favouriteId}
                  className="mb-4 rounded-panel border-3 border-dashed border-ink bg-paper p-[20px_22px]"
                >
                  <h3 className="font-display text-[22px]/[1.3]">{tSaved('unavailableTitle')}</h3>
                  <p className="font-body mt-2 text-[14px]/[1.75] font-medium text-soft">
                    {tSaved('unavailableDescription')}
                  </p>
                </div>
              )
            }
            return (
              <Link
                key={item.favouriteId}
                href={href}
                className="mb-4 block rounded-panel border-3 border-ink bg-surface p-[20px_22px] no-underline shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] duration-[140ms] hover:translate-x-[-2px] hover:translate-y-[-3px] hover:shadow-[8px_9px_0] hover:shadow-ink"
              >
                <div className="flex flex-wrap items-start gap-3">
                  <h3 className="min-w-[170px] flex-1 font-display text-[22px]/[1.3]">
                    {item.type === 'board_request' ? (board?.title ?? '') : (listing?.title ?? '')}
                  </h3>
                  <span
                    className={cn(
                      'font-body whitespace-nowrap rounded-full border-[2.5px] border-ink px-[13px] py-1 text-[12.5px] font-extrabold',
                      item.type === 'board_request'
                        ? 'bg-red text-surface'
                        : listing?.kind === 'human_service'
                          ? 'bg-blue text-surface'
                          : 'bg-paper',
                    )}
                  >
                    {item.type === 'board_request'
                      ? t('fav.boardRequest')
                      : listing?.kind === 'human_service'
                        ? t('fav.humanService')
                        : t('fav.resource')}
                  </span>
                </div>
                {(board?.description || listing?.description) && (
                  <p className="font-body mt-2 line-clamp-2 text-[14px]/[1.75] font-medium text-soft">
                    {item.type === 'board_request' ? board?.description : listing?.description}
                  </p>
                )}
                <div className="font-body mt-2.5 flex flex-wrap items-center gap-2.5 text-[14px] font-semibold text-soft">
                  <span>
                    {t('from')}{' '}
                    <span className="font-extrabold border-b-[2.5px] border-red pb-[1px]">
                      {item.type === 'board_request'
                        ? (board?.requester?.name ?? '')
                        : (listing?.provider?.name ?? '')}
                    </span>
                  </span>
                  {item.type === 'board_request' && board?.offeredValue != null && (
                    <>
                      <span className="h-[22px] w-[3px] shrink-0 rounded-[2px] bg-ink/[0.22]" />
                      <span>{t('fav.offeredValue', { value: number(board.offeredValue) })}</span>
                    </>
                  )}
                  {item.type === 'board_request' && board?.status && (
                    <>
                      <span className="h-[22px] w-[3px] shrink-0 rounded-[2px] bg-ink/[0.22]" />
                      <span>
                        {t(
                          `fav.request${board.status[0].toUpperCase()}${board.status.slice(1)}` as 'fav.requestActive',
                        )}
                      </span>
                    </>
                  )}
                  {item.type === 'offer' && listing?.shahamhamValue != null && (
                    <>
                      <span className="h-[22px] w-[3px] shrink-0 rounded-[2px] bg-ink/[0.22]" />
                      <span>
                        {t('fav.offeredValue', { value: number(listing.shahamhamValue) })}
                      </span>
                    </>
                  )}
                </div>
              </Link>
            )
          })}
          {favHasMore && (
            <div ref={favSentinelRef} className="flex justify-center py-4">
              {favLoadingMore && (
                <span className="font-body text-[13px] font-semibold text-soft">
                  {tMessages('loading')}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </>
  )
}
