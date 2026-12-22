'use client'

import { ExchangeStatusBadge } from '@/components/ExchangeStatusBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { EmptyState } from '@/components/ui/empty-state'
import { useUser } from '@/contexts/UserContext'
import { useConversations } from '@/hooks/useConversations'
import { useFavourites } from '@/hooks/useFavourites'
import { type OfficeTab, useOfficeTab } from '@/hooks/useOfficeTab'
import { Link } from '@/i18n/navigation'
import CirclesIcon from '@/icons/circles.svg'
import HandIcon from '@/icons/hand.svg'
import MessageIcon from '@/icons/message.svg'
import PlantIcon from '@/icons/plant.svg'
import StarIcon from '@/icons/star.svg'
import TargetIcon from '@/icons/target.svg'
import WaveIcon from '@/icons/wave.svg'
import { formatNumber, formatRelativeTime } from '@/lib/utils'
import { usePersonalOfficeQuery } from '@/services/workspace/queries'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import type { FavouriteBoardListing, FavouriteListing } from '@/services/favourites'
import { NotificationsPane } from './notifications-pane'
import { PersonalBalancePane } from './personal-balance-pane'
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

const tabClass =
  'font-body cursor-pointer rounded-full border-[2.5px] border-ink px-[19px] py-[9px] text-[14.5px] font-extrabold shadow-[3px_3px_0] shadow-ink transition-[transform,box-shadow] duration-[120ms] hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0] hover:shadow-ink'
const statBase =
  'flex flex-col items-center gap-1.5 rounded-panel border-3 border-ink bg-surface p-5 text-center shadow-[4px_4px_0] shadow-ink'

export function WorkerOffice() {
  const t = useTranslations('maktabWorker')
  const tMessages = useTranslations('messages')
  const tSaved = useTranslations('maktabSaved')
  const tBalance = useTranslations('maktabPersonalBalance')
  const locale = useLocale()
  const { user } = useUser()
  const [activeTab, setActiveTab] = useOfficeTab()
  const { conversations, loading, loadingMore, hasMore, sentinelRef } = useConversations(
    activeTab === 'messages',
  )
  const {
    favourites,
    loading: favLoading,
    loadingMore: favLoadingMore,
    hasMore: favHasMore,
    sentinelRef: favSentinelRef,
  } = useFavourites(activeTab === 'saved')
  const number = (value: number) => formatNumber(value, { locale })
  const org = user?.org?.legalName ?? ''
  const office = usePersonalOfficeQuery('worker', user?.uuid).data?.data
  const count = (value: number | undefined) => (value === undefined ? '—' : number(value))

  const tabs: Array<{ key: OfficeTab; label: string }> = [
    { key: 'balances', label: t('tabs.balances') },
    { key: 'messages', label: t('tabs.messages') },
    { key: 'notifications', label: t('tabs.notifications') },
    { key: 'reviews', label: t('tabs.reviews') },
    { key: 'saved', label: t('tabs.favourites') },
  ]

  return (
    <div className="-mx-1.5 -mt-0.5 -mb-3">
      <header className="mb-2">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1] max-[520px]:text-[40px]">
          {t('title')}
        </h1>
        <p className="mt-1 font-body text-[17px] font-medium text-soft">
          {t('subtitle', { name: [user?.first, user?.last].filter(Boolean).join(' '), org })}
        </p>
      </header>

      <nav aria-label={t('tabsLabel')} className="mt-5 mb-7 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              tabClass,
              activeTab === tab.key ? 'bg-ink text-surface' : 'bg-surface text-ink',
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'balances' && (
        <div>
          <PersonalBalancePane kind="worker">
            {(balance) => (
              <div className="grid grid-cols-2 gap-3.5 min-[640px]:grid-cols-4">
                <div className={cn(statBase, 'col-span-2 min-[640px]:col-span-1 bg-gold')}>
                  <span className="size-10">
                    <Image src={PlantIcon} alt="" className="size-full" />
                  </span>
                  <span className="font-display text-[40px]/[1] tabular-nums">
                    {number(balance.spendable)}
                  </span>
                  <span className="font-body text-[14px] font-bold">{t('bal.personal')}</span>
                  <span className="font-body text-[12px] text-soft">
                    {balance.reserved
                      ? tBalance('reservedNote', { amount: number(balance.reserved) })
                      : t('bal.personalNote')}
                  </span>
                </div>
                <div className={statBase}>
                  <span className="size-9">
                    <Image src={CirclesIcon} alt="" className="size-full" />
                  </span>
                  <span className="font-display text-[32px]/[1] tabular-nums">
                    {number(balance.allowance)}
                  </span>
                  <span className="font-body text-[14px] font-bold">{t('bal.monthly')}</span>
                  <span className="font-body text-[12px] text-soft">{t('bal.monthlyNote')}</span>
                </div>
                <div className={statBase}>
                  <span className="size-9">
                    <Image src={WaveIcon} alt="" className="size-full" />
                  </span>
                  <span className="font-display text-[32px]/[1] tabular-nums">
                    {number(balance.remaining)}
                  </span>
                  <span className="font-body text-[14px] font-bold">{t('bal.remaining')}</span>
                  <span className="font-body text-[12px] text-soft">
                    {t('bal.remainingNote', { spent: number(balance.used) })}
                  </span>
                </div>
                <div className={statBase}>
                  <span className="size-9">
                    <Image src={HandIcon} alt="" className="size-full" />
                  </span>
                  <span className="font-display text-[32px]/[1] tabular-nums">
                    {number(balance.advance)}
                  </span>
                  <span className="font-body text-[14px] font-bold">{tBalance('advance')}</span>
                  <span className="font-body text-[12px] text-soft">{tBalance('advanceNote')}</span>
                </div>
              </div>
            )}
          </PersonalBalancePane>

          <div className="mt-5 flex items-center gap-4 rounded-panel border-3 border-ink bg-gold px-5 py-4 shadow-[4px_4px_0] shadow-ink">
            <span className="size-10 shrink-0">
              <Image src={PlantIcon} alt="" className="size-full" />
            </span>
            <p className="font-body text-[15px]/[1.8] font-semibold">
              <b className="font-display text-[17px]">{t('bal.earnTitle')}</b> {t('bal.earnBody')}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 min-[520px]:grid-cols-3">
            <Link
              href="/maktab/exchanges"
              className="flex flex-col gap-2 rounded-panel border-3 border-ink bg-surface p-5 no-underline shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[6px_8px_0]"
            >
              <span className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-red font-display text-[16px] text-surface">
                  {count(office?.exchange?.operations)}
                </span>
                <span className="size-8">
                  <Image src={TargetIcon} alt="" className="size-full" />
                </span>
              </span>
              <b className="font-display text-[20px]">{t('quick.operations')}</b>
              <p className="font-body text-[13px] text-soft">{t('quick.operationsDesc')}</p>
            </Link>
            <Link
              href="/maktab/listing-drafts"
              className="flex flex-col gap-2 rounded-panel border-3 border-ink bg-surface p-5 no-underline shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[6px_8px_0]"
            >
              <span className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-ink font-display text-[16px] text-surface">
                  {count(office?.marketplace?.drafts)}
                </span>
                <span className="size-8">
                  <Image src={HandIcon} alt="" className="size-full" />
                </span>
              </span>
              <b className="font-display text-[20px]">{t('quick.drafts')}</b>
              <p className="font-body text-[13px] text-soft">{t('quick.draftsDesc')}</p>
            </Link>
            <Link
              href="/maktab/personal-requests"
              className="flex flex-col gap-2 rounded-panel border-3 border-ink bg-surface p-5 no-underline shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[6px_8px_0]"
            >
              <span className="size-8">
                <Image src={StarIcon} alt="" className="size-full" />
              </span>
              <b className="font-display text-[20px]">{t('quick.myAsks')}</b>
              <p className="font-body text-[13px] text-soft">{t('quick.myAsksDesc')}</p>
            </Link>
          </div>
        </div>
      )}

      {activeTab === 'messages' && (
        <div>
          <div className="mb-4 flex items-start gap-[13px] rounded-card border-[2.5px] border-dashed border-ink bg-paper p-[15px_18px]">
            <div className="grid w-[30px] h-[32px] shrink-0 place-items-center overflow-hidden opacity-60">
              <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
            </div>
            <p className="font-body text-[14.5px]/[1.85] font-semibold text-soft">
              {t('messages.ownNote')}
            </p>
          </div>
          {!loading && conversations.length === 0 && (
            <EmptyState
              icon={MessageIcon}
              title={t('messages.empty')}
              description={t('messages.emptyDescription')}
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
                    {conv.counterparty?.name ?? t('messages.unknown')}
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

      {activeTab === 'notifications' && <NotificationsPane />}

      {activeTab === 'reviews' && <ReviewsPane sides={['provider', 'recipient']} />}

      {activeTab === 'saved' && (
        <div>
          <div className="mb-4 flex items-start gap-[13px] rounded-card border-[2.5px] border-dashed border-ink bg-paper p-[15px_18px]">
            <div className="grid w-[30px] h-[32px] shrink-0 place-items-center overflow-hidden opacity-60">
              <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
            </div>
            <p className="font-body text-[14.5px]/[1.85] font-semibold text-soft">
              {t('fav.sharedNote')}
            </p>
          </div>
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
                    {t('fav.from')}{' '}
                    <span className="font-extrabold border-b-[2.5px] border-red pb-[1px]">
                      {item.type === 'board_request'
                        ? (board?.requester?.name ?? '')
                        : (item.savedBy?.name ?? '')}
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
    </div>
  )
}
