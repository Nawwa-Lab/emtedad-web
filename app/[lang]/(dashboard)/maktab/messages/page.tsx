'use client'

import { ExchangeStatusBadge } from '@/components/ExchangeStatusBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { EmptyState } from '@/components/ui/empty-state'
import { useUser } from '@/contexts/UserContext'
import { useConversations } from '@/hooks/useConversations'
import { Link } from '@/i18n/navigation'
import CirclesIcon from '@/icons/circles.svg'
import MessageIcon from '@/icons/message.svg'
import PlantIcon from '@/icons/plant.svg'
import NoteIcon from '@/icons/star-2.svg'
import { formatNumber, formatRelativeTime } from '@/lib/utils'
import type { ConversationCardView } from '@/services/workspace/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'

const officeLinks = [
  { key: 'balances', href: '/maktab/balances' },
  { key: 'favorites', href: '/maktab/favourites' },
  { key: 'team', href: '/maktab/team' },
  { key: 'notifications', href: '/maktab/notifications' },
  { key: 'messages' },
] as const

const tabClass =
  'inline-flex rounded-full border-[2.5px] border-ink bg-surface px-[22px] py-[11px] font-display text-[19px]/[1] text-ink shadow-[4px_4px_0] shadow-ink transition hover:translate-x-px hover:translate-y-px hover:bg-gold hover:shadow-[2px_2px_0]'

function ConversationCard({ conv }: { conv: ConversationCardView }) {
  const t = useTranslations('messages')
  const locale = useLocale()
  const unread = (conv.unreadCount ?? 0) > 0

  return (
    <Link
      href={
        conv.exchangeId
          ? `/exchange/${conv.exchangeId}/conversation`
          : `/maktab/messages/${conv.conversationId}`
      }
      className={cn(
        'relative flex items-start gap-4 rounded-panel border-3 border-ink bg-surface px-[22px] py-5 shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-[3px] hover:shadow-[8px_9px_0]',
        unread && 'bg-gold',
      )}
    >
      {unread && (
        <span className="absolute font-body -top-[11px] -start-[11px] z-3 inline-flex h-6 min-w-6 items-center justify-center rounded-full border-[2.5px] border-ink bg-red px-1.5 text-[13px] font-extrabold leading-none text-surface">
          {conv.unreadCount! > 9 ? '9+' : formatNumber(conv.unreadCount!, { locale })}
        </span>
      )}
      <Avatar className={cn('size-14 shadow-[2px_2px_0] shadow-ink', unread && 'bg-surface')}>
        {conv.counterparty?.imageUrl && <AvatarImage src={conv.counterparty.imageUrl} />}
        <AvatarFallback className="text-[24px]">
          {(conv.counterparty?.name ?? '?')[0]}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <b className="truncate font-display text-[23px]/[1.2]">
              {conv.counterparty?.name ?? ''}
            </b>
            {conv.status && <ExchangeStatusBadge status={conv.status} />}
          </div>
          {conv.lastMessageAt && (
            <span className="ms-auto whitespace-nowrap font-body text-[13.5px] font-semibold text-soft">
              {formatRelativeTime(conv.lastMessageAt, { locale })}
            </span>
          )}
        </div>
        {conv.exchangeTitle && (
          <span className="mt-1 block font-body text-[14.5px] font-semibold text-soft">
            {t('regarding', {
              subject: conv.exchangeTitle,
              value: formatNumber(conv.shahamhamValue ?? 0, { locale }),
            })}
          </span>
        )}
        {conv.lastMessageContent && (
          <p className="mt-2.5 line-clamp-1 font-body text-[16px]/[1.8] font-medium">
            {conv.lastMessageContent}
          </p>
        )}
      </div>
    </Link>
  )
}

export default function MessagesPage() {
  const t = useTranslations('messages')
  const locale = useLocale()
  const { user } = useUser()
  const { conversations, loading, loadingMore, hasMore, sentinelRef } = useConversations()

  const name = user?.org?.legalName ?? user?.first ?? ''
  const unreadCount = conversations.reduce((sum, c) => sum + (c.unreadCount ?? 0), 0)

  const namliyaConversations = conversations.filter((c) => c.market === 'namlya')
  const khalliConversations = conversations.filter(
    (c) => c.market === 'khalli_khales' || c.market === 'khalli',
  )

  const sections = [
    { key: 'namliya', icon: CirclesIcon, items: namliyaConversations },
    { key: 'khalliKhales', icon: PlantIcon, items: khalliConversations },
  ] as const

  return (
    <div>
      <header className="mb-2 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1]">{t('title')}</h1>
        <p className="pb-2.5 font-body text-[17px] font-medium text-soft">
          {t('description', {
            name,
            total: formatNumber(conversations.length, { locale }),
            unread: formatNumber(unreadCount, { locale }),
          })}
        </p>
      </header>

      <nav aria-label={t('officeNavLabel')} className="mt-5 mb-[22px] flex flex-wrap gap-2.5">
        {officeLinks.map((item) =>
          item.key === 'messages' ? (
            <span
              key={item.key}
              aria-current="page"
              className={cn(tabClass, 'bg-red text-surface')}
            >
              {t(`officeNav.${item.key}`)}
            </span>
          ) : (
            <Link key={item.key} href={item.href} className={tabClass}>
              {t(`officeNav.${item.key}`)}
            </Link>
          ),
        )}
      </nav>

      <div className="mt-6 flex items-center gap-4 rounded-panel border-3 border-ink bg-gold px-6 py-5 shadow-[6px_6px_0] shadow-ink">
        <span className="flex h-12 w-11 shrink-0 items-center justify-center">
          <Image src={NoteIcon} alt="" className="h-auto w-full max-h-full max-w-full" />
        </span>
        <p className="min-w-[200px] flex-1 font-body text-[16px]/[1.9] font-semibold">
          <b className="font-display text-[18px]">{t('note.title')}</b> {t('note.body')}
        </p>
      </div>

      {loading && (
        <p className="mt-8 text-center font-body text-[15px] text-soft">{t('loading')}</p>
      )}

      {!loading && conversations.length === 0 && (
        <EmptyState
          icon={MessageIcon}
          title={t('empty')}
          description={t('emptyDescription')}
          className="mt-8"
        />
      )}

      {!loading &&
        sections.map((section) =>
          section.items.length > 0 ? (
            <section key={section.key}>
              <div className="mt-7 mb-4 flex flex-wrap items-center gap-3.5">
                <span className="grid size-[42px] shrink-0 place-items-center rounded-[12px] border-[2.5px] border-ink bg-surface p-1.5 shadow-[2px_2px_0] shadow-ink">
                  <Image src={section.icon} alt="" className="size-full" />
                </span>
                <h2 className="font-display text-[30px]/[1.2]">{t(`sections.${section.key}`)}</h2>
                <span className="ms-auto font-body text-[15px] font-bold text-soft">
                  {formatNumber(section.items.length, { locale })}
                </span>
              </div>
              <div className="flex flex-col gap-3.5">
                {section.items.map((conv) => (
                  <ConversationCard key={conv.conversationId} conv={conv} />
                ))}
              </div>
            </section>
          ) : null,
        )}

      {!loading && hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-6">
          {loadingMore && (
            <span className="font-body text-[14px] font-semibold text-soft">{t('loading')}</span>
          )}
        </div>
      )}
    </div>
  )
}
