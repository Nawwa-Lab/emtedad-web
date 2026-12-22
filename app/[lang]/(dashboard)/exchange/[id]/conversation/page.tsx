'use client'

import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { useUser } from '@/contexts/UserContext'
import MessageIcon from '@/icons/message.svg'
import { formatRelativeDate, formatTime } from '@/lib/utils'
import { conversationsApi } from '@/services/conversations/api'
import { Download } from 'lucide-react'
import { useExchangeChat } from '@/services/conversations/use-exchange-chat'
import type { MessageView, PageCursor } from '@/services/workspace/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useExchange } from '../layout'
import { fileExtension, fileSize } from '../_components/helpers'
import { Link } from '@/i18n/navigation'
import { toast } from '@/components/ui/toast'

const MAX_FILE_SIZE = 8 * 1024 * 1024

export default function ConversationPage() {
  const { id, summary, agreement, side } = useExchange()
  const t = useTranslations('messages')
  const locale = useLocale()
  const { user } = useUser()

  const [messages, setMessages] = useState<MessageView[]>([])
  const [page, setPage] = useState<PageCursor | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [message, setMessage] = useState('')
  const threadRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const lastReadRef = useRef<string | null>(null)

  useEffect(() => {
    if (!id) return
    conversationsApi
      .messages(id, { limit: 30 })
      .then((res) => {
        setMessages(res.data.items.slice().reverse())
        setPage(res.data.page)
      })
      .catch(() => {})
      .finally(() => setLoaded(true))

    // Poll for new messages every 5 seconds to catch file messages sent via REST API
    const interval = setInterval(() => {
      conversationsApi
        .messages(id, { limit: 30 })
        .then((res) => {
          setMessages(res.data.items.slice().reverse())
          setPage(res.data.page)
        })
        .catch(() => {})
    }, 5000)

    return () => clearInterval(interval)
  }, [id])

  const chat = useExchangeChat(summary?.conversationId ?? null)

  const allMessages = useMemo(() => {
    const seen = new Set<string>()
    const merged: MessageView[] = []
    for (const m of [...messages, ...chat.messages]) {
      const key = m.messageId ?? m.sequence
      if (seen.has(key)) continue
      seen.add(key)
      merged.push(m)
    }
    return merged.sort((a, b) => {
      const diff = BigInt(a.sequence) - BigInt(b.sequence)
      return diff < BigInt(0) ? -1 : diff > BigInt(0) ? 1 : 0
    })
  }, [messages, chat.messages])

  useEffect(() => {
    const el = threadRef.current
    if (!el) return
    el.scrollTo({
      top: el.scrollHeight,
      behavior: chat.messages.length > 0 ? 'smooth' : 'auto',
    })
  }, [allMessages.length, chat.messages.length])

  useEffect(() => {
    if (!allMessages.length || !summary) return
    const last = allMessages[allMessages.length - 1]
    if (!last?.sequence || last.sequence === lastReadRef.current) return
    lastReadRef.current = last.sequence
    if (chat.isConnected) {
      chat.markRead?.(last.sequence)
    } else {
      conversationsApi.markRead(id, summary.conversationId, last.sequence).catch(() => {})
    }
  }, [allMessages, id, summary, chat])

  const loadOlder = useCallback(() => {
    if (!page?.nextCursor) return
    conversationsApi
      .messages(id, { limit: 30, cursor: page.nextCursor })
      .then((res) => {
        setMessages((prev) => [...res.data.items.slice().reverse(), ...prev])
        setPage(res.data.page)
      })
      .catch(() => {})
  }, [id, page])

  const reloadMessages = useCallback(() => {
    conversationsApi
      .messages(id, { limit: 30 })
      .then((res) => {
        setMessages(res.data.items.slice().reverse())
        setPage(res.data.page)
      })
      .catch(() => {})
  }, [id])

  const handleSend = useCallback(() => {
    if (!message.trim()) return
    if (chat.isConnected) {
      chat.sendMessage(message.trim())
      setMessage('')
    } else {
      conversationsApi
        .sendMessage(id, {
          clientMessageId: crypto.randomUUID(),
          kind: 'text',
          content: message.trim(),
        })
        .then(() => {
          setMessage('')
          reloadMessages()
        })
        .catch(() => {})
    }
  }, [id, message, chat, reloadMessages])

  const handleAttach = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      if (file.size > MAX_FILE_SIZE) {
        toast.add({ title: t('errors.fileTooLarge') })
        e.target.value = ''
        return
      }
      const form = new FormData()
      form.append('file', file)
      conversationsApi
        .uploadFile(id, form)
        .then((res) => {
          const deliverableId = res.data.file.deliverableId
          if (deliverableId) {
            conversationsApi
              .sendMessage(id, {
                clientMessageId: crypto.randomUUID(),
                kind: 'file',
                attachmentId: deliverableId,
              })
              .then(() => reloadMessages())
              .catch(() => {})
          } else {
            reloadMessages()
          }
        })
        .catch(() => {})
      e.target.value = ''
    },
    [id, reloadMessages, t],
  )

  const pendingAmendment = agreement?.amendment?.status === 'pending'

  return (
    <div className="rounded-panel border-3 border-ink bg-surface px-6 py-6.5 shadow-[6px_6px_0]">
      <div ref={threadRef} className="max-h-225 overflow-y-auto pe-1">
        {page?.hasMore && (
          <div className="mb-4 text-center">
            <Button variant="outline" onClick={loadOlder}>
              {t('loadOlder')}
            </Button>
          </div>
        )}
        {loaded && allMessages.length === 0 && (
          <EmptyState
            icon={MessageIcon}
            title={t('noMessages')}
            description={t('noMessagesDescription')}
            className="border-0 bg-transparent"
          />
        )}
        {allMessages.map((msg, i) => {
          const prevMsg = i > 0 ? allMessages[i - 1] : null
          const showDaySep =
            msg.sentAt &&
            (!prevMsg?.sentAt ||
              new Date(msg.sentAt).toDateString() !== new Date(prevMsg.sentAt).toDateString())
          const daySepEl = showDaySep ? (
            <div className="my-[18px] flex items-center gap-3.5 font-body text-[14px] font-bold text-soft">
              <span className="h-[2.5px] flex-1 rounded-full bg-ink/20" />
              {formatRelativeDate(msg.sentAt!, { locale, now: new Date() })}
              <span className="h-[2.5px] flex-1 rounded-full bg-ink/20" />
            </div>
          ) : null

          if (msg.kind === 'system') {
            return (
              <div key={msg.messageId ?? msg.sequence}>
                {daySepEl}
                <div className="mb-4 text-center">
                  <span className="inline-block rounded-full border-[2.5px] border-ink bg-blue px-5 py-[9px] font-body text-[14.5px] font-bold text-surface">
                    {msg.content}
                  </span>
                </div>
              </div>
            )
          }
          const isUs = msg.senderId === user?.uuid
          return (
            <div key={msg.messageId ?? msg.sequence}>
              {daySepEl}
              {msg.fileName ? (
                <div className={cn('mb-4 max-w-[76%]', isUs ? 'ms-auto' : 'me-auto')}>
                  <div
                    className={cn(
                      'rounded-[18px] border-[2.5px] border-ink px-[18px] py-3.5 font-body text-[16.5px]/[1.9] font-medium',
                      isUs ? 'rounded-se-[6px] bg-paper' : 'rounded-ss-[6px] bg-gold',
                    )}
                  >
                    <span className="mb-1 block font-display text-[16px]">
                      {msg.senderName ?? msg.sender?.name ?? ''}
                    </span>
                    <a
                      href={
                        msg.fileUrl ?? conversationsApi.downloadFileUrl(id, msg.attachmentId ?? '')
                      }
                      download={msg.fileName}
                      className="mt-2.5 flex items-center gap-3 rounded-card border-[2.5px] border-ink bg-surface px-[15px] py-[11px] transition-colors hover:bg-gold"
                    >
                      <span className="grid size-[42px] shrink-0 place-items-center rounded-[10px] border-[2.5px] border-ink bg-red font-body text-[12px] font-extrabold text-surface">
                        {fileExtension(msg.fileName)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <b className="block truncate font-body text-[15px] font-extrabold">
                          {msg.fileName}
                        </b>
                        {msg.fileSize != null && (
                          <span className="block font-body text-[13px] font-semibold text-soft">
                            {fileSize(msg.fileSize)}
                          </span>
                        )}
                      </span>
                      <Download className="size-[20px] shrink-0 text-ink" />
                    </a>
                  </div>
                  {msg.sentAt && (
                    <span className="mt-[7px] block font-body text-[12.5px] font-semibold text-soft">
                      {formatTime(msg.sentAt, { locale })}
                    </span>
                  )}
                </div>
              ) : (
                <div className={cn('mb-4 max-w-[76%]', isUs ? 'ms-auto' : 'me-auto')}>
                  <span className="mb-1 block font-display text-[16px]">
                    {msg.senderName ?? msg.sender?.name ?? ''}
                  </span>
                  <div
                    className={cn(
                      'rounded-[18px] border-[2.5px] border-ink px-[18px] py-3.5 font-body text-[16.5px]/[1.9] font-medium',
                      isUs ? 'rounded-se-[6px] bg-paper' : 'rounded-ss-[6px] bg-gold',
                    )}
                  >
                    {msg.content}
                  </div>
                  {msg.sentAt && (
                    <span className="mt-[7px] block font-body text-[12.5px] font-semibold text-soft">
                      {formatTime(msg.sentAt, { locale })}
                    </span>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {pendingAmendment && summary && (
        <div className="mt-3 rounded-card border-[2.5px] border-ink bg-gold/20 px-5 py-3 text-center">
          {side !== agreement?.amendment?.authorSide ? (
            <Link
              href={`/exchange/${id}/agreement`}
              className="font-body text-[15px] font-bold text-blue underline"
            >
              {t('amendmentBar.review')}
            </Link>
          ) : (
            <Link
              href={`/exchange/${id}/agreement`}
              className="font-body text-[15px] font-bold text-blue underline"
            >
              {t('amendmentBar.edit')}
            </Link>
          )}
        </div>
      )}

      <div className="mt-5 flex items-center gap-3 border-t-[3px] border-dashed border-ink/25 pt-5">
        <input
          type="text"
          placeholder={t('composer.placeholder')}
          aria-label={t('composer.placeholder')}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          className="min-w-0 flex-1 rounded-full border-[2.5px] border-ink bg-paper px-5 py-[13px] font-body text-[16px] font-semibold text-ink outline-none focus:outline-[3px] focus:outline-blue focus:outline-offset-2"
        />
        <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
        <Button
          type="button"
          aria-label={t('composer.attach')}
          onClick={handleAttach}
          className="grid size-[50px] shrink-0 place-items-center text-ink rounded-full border-[2.5px] border-ink bg-surface font-display text-[22px] shadow-[3px_3px_0] shadow-ink transition-colors hover:bg-gold"
        >
          +
        </Button>
        <Button
          variant="primary"
          shape="round"
          effect="3d"
          className="font-extrabold"
          disabled={!message.trim()}
          onClick={handleSend}
        >
          {t('composer.send')}
        </Button>
      </div>
    </div>
  )
}
