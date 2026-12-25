'use client'

import { ExchangeStatusBadge } from '@/components/ExchangeStatusBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { EmptyState } from '@/components/ui/empty-state'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useCurrentTime } from '@/hooks/useCurrentTime'
import { useConversations } from '@/hooks/useConversations'
import { Link } from '@/i18n/navigation'
import MessageIcon from '@/icons/message.svg'
import NoteIcon from '@/icons/star-2.svg'
import { formatNumber, formatRelativeTime } from '@/lib/utils'
import type { ConversationCardView, PageCursor } from '@/services/workspace/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { type ReactNode, useState } from 'react'

type Filter = 'all' | 'namliya' | 'khalli'

const FILTERS: Filter[] = ['all', 'namliya', 'khalli']

function isNamliya(c: ConversationCardView) {
  return c.market === 'namlya'
}
function isKhalli(c: ConversationCardView) {
  return c.market === 'khalli_khales' || c.market === 'khalli'
}

function unreadIn(list: ConversationCardView[]) {
  return list.filter((c) => (c.unreadCount ?? 0) > 0).length
}

function ConversationCard({ conv }: { conv: ConversationCardView }) {
  const t = useTranslations('messages')
  const locale = useLocale()
  const now = useCurrentTime()
  const unread = (conv.unreadCount ?? 0) > 0

  return (
    <Link
      href={
        conv.exchangeId
          ? `/exchange/${conv.exchangeId}/chat`
          : `/maktab/messages/${conv.conversationId}`
      }
      className={cn(
        'relative flex items-start gap-4 rounded-panel border-3 border-ink bg-surface px-[22px] py-5 shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-[3px] hover:shadow-[8px_9px_0]',
        unread && 'bg-gold',
      )}
    >
      {unread && (
        <span className="absolute -top-[11px] -start-[11px] z-3 inline-flex h-6 min-w-6 items-center justify-center rounded-full border-[2.5px] border-ink bg-red px-1.5 font-body text-[13px] font-extrabold leading-none text-surface">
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
              {formatRelativeTime(conv.lastMessageAt, { locale, now })}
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

export function MessagesList({
  initialItems,
  initialPage,
  children,
}: {
  initialItems: ConversationCardView[]
  initialPage: PageCursor | null
  children: ReactNode
}) {
  const t = useTranslations('messages')
  const { conversations, loadingMore, hasMore, sentinelRef } = useConversations(true, {
    items: initialItems,
    page: initialPage,
    limit: 50,
  })

  const [filter, setFilter] = useState<Filter>('all')

  const namliyaList = conversations.filter(isNamliya)
  const khalliList = conversations.filter(isKhalli)

  const counts: Record<Filter, number> = {
    all: unreadIn(conversations),
    namliya: unreadIn(namliyaList),
    khalli: unreadIn(khalliList),
  }

  const filtered =
    filter === 'namliya' ? namliyaList : filter === 'khalli' ? khalliList : conversations

  return (
    <div>
      <header className="mb-2 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1]">{t('title')}</h1>
      </header>

      {children}

      <div className="mt-6 flex items-center gap-4 rounded-panel border-3 border-ink bg-gold px-6 py-5 shadow-[6px_6px_0] shadow-ink">
        <span className="flex h-12 w-11 shrink-0 items-center justify-center">
          <Image src={NoteIcon} alt="" className="h-auto w-full max-h-full max-w-full" />
        </span>
        <p className="min-w-[200px] flex-1 font-body text-[16px]/[1.9] font-semibold">
          <b className="font-display text-[18px]">{t('note.title')}</b> {t('note.body')}
        </p>
      </div>

      <ToggleGroup
        value={[filter]}
        onValueChange={(v) => v[0] && setFilter(v[0] as Filter)}
        className="mt-6 mb-5 flex-wrap"
      >
        {FILTERS.map((key) => (
          <ToggleGroupItem key={key} value={key} count={counts[key]}>
            {t(`filters.${key}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {filtered.length === 0 ? (
        <EmptyState
          icon={MessageIcon}
          title={t('empty')}
          description={t('emptyDescription')}
          className="mt-8"
        />
      ) : (
        <div className="flex flex-col gap-3.5">
          {filtered.map((conv) => (
            <ConversationCard key={conv.conversationId} conv={conv} />
          ))}
        </div>
      )}

      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-6">
          {loadingMore && (
            <span className="font-body text-[14px] font-semibold text-soft">{t('loading')}</span>
          )}
        </div>
      )}
    </div>
  )
}
