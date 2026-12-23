'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import { Link, useRouter } from '@/i18n/navigation'
import StarIcon from '@/icons/star.svg'
import { formatNumber } from '@/lib/utils'
import { alaeshApi, type AlaeshListingDetail, type AlaeshResponder } from '@/services/alaesh'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import { formatListingCategory, formatListingTimeframe, toAlaeshMarket } from '../../listing'

export function AlaeshRequestDetailView({
  listing,
  responses,
}: {
  listing: AlaeshListingDetail
  responses: AlaeshResponder[]
}) {
  const t = useTranslations('alaesh')
  const global = useTranslations('global')
  const locale = useLocale()
  const router = useRouter()
  const [saved, setSaved] = useState(false)
  const [dialog, setDialog] = useState<'reply' | 'responders' | null>(null)
  const [message, setMessage] = useState('')
  const [replied, setReplied] = useState(listing.hasResponded)
  const [sending, setSending] = useState(false)
  const [selectedResponseId, setSelectedResponseId] = useState<string | null>(
    responses.find((response) => !response.selected)?.responseId ??
      responses[0]?.responseId ??
      null,
  )
  const [convertingId, setConvertingId] = useState<string | null>(null)
  const n = (value: number) => formatNumber(value, { locale })

  const market = toAlaeshMarket(listing)
  const category = formatListingCategory(listing, (key) => t(key))
  const timeframe = formatListingTimeframe(listing, locale) ?? t('create.details.timeframes.open')
  const value = Number(listing.offeredValue ?? 0)
  const provider = listing.author?.name ?? ''
  const profileHref =
    listing.author?.type === 'organization'
      ? `/organization/${listing.author.id}`
      : `/member/${listing.author?.id ?? ''}`
  const selectedResponse = responses.find((response) => response.responseId === selectedResponseId)

  const openReply = () => {
    if (listing.own) {
      setDialog('responders')
      return
    }
    if (replied) {
      toast.add({ title: t('detail.replied') })
      return
    }
    if (!listing.canReply) {
      toast.add({ title: t('detail.cannotReply'), type: 'error' })
      return
    }
    setDialog('reply')
  }

  const reply = async () => {
    const text = message.trim()
    if (!text || sending) return
    setSending(true)
    try {
      await alaeshApi.respond(listing.listingId, { message: text })
      setReplied(true)
      setMessage('')
      setDialog(null)
      toast.add({ title: t('feedback.replySent') })
      router.refresh()
    } catch {
      toast.add({ title: t('feedback.actionFailed'), type: 'error' })
    } finally {
      setSending(false)
    }
  }

  const convert = async () => {
    if (!selectedResponse || selectedResponse.selected || convertingId) return
    setConvertingId(selectedResponse.responseId)
    try {
      const result = await alaeshApi.convert(listing.listingId, selectedResponse.responseId)
      toast.add({ title: t('feedback.converted') })
      setDialog(null)
      if (result.conversationId) {
        router.push(`/maktab/messages/${result.conversationId}`)
      } else {
        router.refresh()
      }
    } catch {
      toast.add({ title: t('feedback.actionFailed'), type: 'error' })
    } finally {
      setConvertingId(null)
    }
  }

  return (
    <div className="grid items-start gap-6 min-[981px]:grid-cols-[1.6fr_1fr]">
      <section className="rounded-panel border-[3px] border-ink bg-surface px-7.5 py-7 shadow-[6px_6px_0] shadow-ink max-[520px]:px-5">
        <div className="mb-3.5 flex flex-wrap items-center gap-3">
          <span className="rounded-full border-[2.5px] border-ink bg-blue px-3.5 py-1 font-body text-[13px] font-bold text-surface">
            {category}
          </span>
          <span className="rounded-full border-[2.5px] border-ink bg-paper px-3.5 py-1 font-body text-[13px] font-bold">
            {t(`markets.${market}`)}
          </span>
          <span className="rounded-full border-[2.5px] border-ink bg-gold px-3.5 py-1 font-body text-[13px] font-extrabold">
            {t('card.replySummary', { count: n(listing.responseCount) })}
          </span>
        </div>

        <h1 className="font-display text-[clamp(30px,4.2vw,44px)]/[1.2]">{listing.title}</h1>
        <p className="mt-3 font-body text-[17.5px]/[2] font-medium text-soft">
          {listing.description}
        </p>

        <div className="mt-6 grid gap-3.5 min-[621px]:grid-cols-3">
          <Fact label={t('detail.value')} highlighted>
            {value === 0 ? (
              <span className="text-red">{global('free')}</span>
            ) : (
              <>
                {n(value)} {global('currency')}
              </>
            )}
          </Fact>
          <Fact label={t('detail.timeframe')}>{timeframe}</Fact>
          <Fact label={t('detail.market')}>{t(`markets.${market}Short`)}</Fact>
        </div>
      </section>

      <aside>
        <section className="mb-5.5 rounded-panel border-[3px] border-ink bg-red px-6.5 py-6 text-center text-surface shadow-[6px_6px_0] shadow-ink">
          <span className="block font-body text-[15px] font-bold text-surface/90">
            {t('detail.value')}
          </span>
          {value === 0 ? (
            <strong className="mt-1 block font-display text-[56px]/[1.05] font-normal text-gold">
              {global('free')}
            </strong>
          ) : (
            <>
              <strong className="mt-1 block font-display text-[56px]/[1.05] font-normal">
                {n(value)}
                <small className="ms-1.5 text-xl text-gold">{global('currency')}</small>
              </strong>
              <span className="mt-1.5 block font-body text-[12.5px] font-semibold text-surface/85">
                {t('card.taxLong', { percent: n(14) })}
              </span>
            </>
          )}
        </section>

        <section className="rounded-panel border-[3px] border-ink bg-surface px-6.5 py-6 shadow-[6px_6px_0] shadow-ink">
          <div className="mb-4 flex flex-wrap items-center gap-3.5">
            <span className="grid size-15 place-items-center rounded-field border-[2.5px] border-ink bg-gold font-display text-[26px] shadow-[3px_3px_0] shadow-ink">
              {provider.charAt(0)}
            </span>
            <span>
              <strong className="block font-display text-2xl/[1.2] font-normal">
                {listing.author ? (
                  <Link href={profileHref} className="hover:text-red">
                    {provider}
                  </Link>
                ) : (
                  provider
                )}
              </strong>
              {listing.author && (
                <Link
                  href={profileHref}
                  className="font-body text-sm font-bold text-blue hover:text-red"
                >
                  {t('detail.openProfile')}
                </Link>
              )}
            </span>
          </div>

          <div className="flex items-center gap-3 border-t-[2.5px] border-dashed border-ink/25 py-3.5">
            <span className="min-w-0 flex-1">
              <strong className="block font-display text-[19px]/[1.25] font-normal">
                {t('detail.satisfaction')}
              </strong>
              <span className="font-body text-sm font-semibold text-soft">
                {listing.rating?.status === 'rated' ? t('detail.rated') : t('detail.unrated')}
              </span>
            </span>
            {listing.rating?.badge && (
              <span className="inline-flex items-center gap-1 rounded-full border-[2.5px] border-ink bg-gold px-2.5 py-1 font-body text-xs font-extrabold">
                <Image src={StarIcon} alt="" className="size-4" />
                {global(`badges.${listing.rating.badge}`)}
              </span>
            )}
          </div>

          <div className="border-t-[2.5px] border-dashed border-ink/25 py-3.5">
            <strong className="block font-display text-[19px]/[1.25] font-normal">
              {t('detail.replies')}
            </strong>
            <span className="font-body text-sm font-semibold text-soft">
              {listing.status === 'converted'
                ? t('card.converted')
                : listing.status === 'withdrawn'
                  ? t('card.withdrawn')
                  : t('detail.replyStatus', { count: n(listing.responseCount) })}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap gap-3">
            <Button className="min-w-38 flex-1" onClick={openReply}>
              {t('actions.iHaveFull')}
            </Button>
            <Button
              variant="outline"
              effect="flat"
              className="min-w-30 flex-1"
              aria-pressed={saved}
              disabled
              onClick={() => setSaved((value) => !value)}
            >
              {t(saved ? 'actions.saved' : 'actions.save')}
            </Button>
          </div>

          <div className="mt-4.5 rounded-card border-[2.5px] border-dashed border-ink bg-paper px-5 py-4">
            <strong className="block font-display text-lg font-normal">
              {t('detail.howTitle')}
            </strong>
            <ol className="mt-2 space-y-1.5">
              {[1, 2, 3].map((step) => (
                <li
                  key={step}
                  className="relative ps-6.5 font-body text-[14.5px]/[1.9] font-medium text-soft"
                >
                  <span className="absolute top-1.5 inset-s-0 grid size-5 place-items-center rounded-full border-2 border-ink bg-red font-display text-xs text-surface">
                    {n(step)}
                  </span>
                  {t(`detail.howSteps.${step}`)}
                </li>
              ))}
            </ol>
          </div>
        </section>
      </aside>

      <Dialog open={dialog === 'reply'} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent closeLabel={t('actions.close')} className="sm:w-[min(640px,94vw)]">
          <DialogTitle>{listing.title}</DialogTitle>
          <DialogDescription>{t('detail.replyHint')}</DialogDescription>
          <label
            htmlFor="alaesh-reply"
            className="mb-2 mt-5 block font-body text-sm font-bold text-soft"
          >
            {t('detail.replyLabel')}
          </label>
          <Textarea
            id="alaesh-reply"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t('detail.replyPlaceholder')}
            className="min-h-32"
          />
          <div className="mt-6 flex flex-wrap gap-3 border-t-[3px] border-dashed border-ink pt-5">
            <Button loading={sending} disabled={!message.trim()} onClick={reply}>
              {t('actions.iHaveFull')}
            </Button>
            <DialogClose render={<Button variant="outline" effect="flat" />}>
              {t('actions.close')}
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'responders'} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent closeLabel={t('actions.close')} className="sm:w-[min(760px,94vw)]">
          <DialogTitle>{listing.title}</DialogTitle>
          <DialogDescription>
            {t('dialog.ownerBody', {
              count: n(listing.responseCount),
              market: t(`markets.${market}Short`),
            })}
          </DialogDescription>
          <section className="mt-6">
            <h3 className="font-display text-[22px] text-red">{t('dialog.responders')}</h3>
            {responses.length === 0 ? (
              <p className="mt-2 font-body text-base font-medium text-soft">
                {t('detail.responsesEmpty')}
              </p>
            ) : (
              <ul className="mt-2">
                {responses.map((response) => {
                  const isSelected = response.responseId === selectedResponseId
                  return (
                    <li
                      key={response.responseId}
                      className="relative mb-1.5 ps-5.5 font-body text-base/[1.95] font-medium text-soft before:absolute before:top-3 before:inset-s-0.5 before:size-2.25 before:rounded-full before:border-2 before:border-ink before:bg-gold"
                    >
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        disabled={response.selected || listing.status !== 'active'}
                        onClick={() => setSelectedResponseId(response.responseId)}
                        className={cn(
                          'text-start disabled:cursor-default',
                          isSelected && 'font-extrabold text-ink',
                        )}
                      >
                        {response.author?.name ?? ''} — {response.message}
                        {response.selected && ` · ${t('detail.selected')}`}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
          <div className="mt-6 flex flex-wrap gap-3 border-t-[3px] border-dashed border-ink pt-5">
            {listing.status === 'active' && (
              <Button
                loading={Boolean(convertingId)}
                disabled={!selectedResponse || selectedResponse.selected}
                onClick={convert}
              >
                {t('actions.chooseProvider')}
              </Button>
            )}
            <DialogClose render={<Button variant="outline" effect="flat" />}>
              {t('actions.close')}
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Fact({
  label,
  highlighted = false,
  children,
}: {
  label: string
  highlighted?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={`rounded-card border-[2.5px] border-ink p-4 ${highlighted ? 'bg-gold' : 'bg-paper'}`}
    >
      <span className="block font-body text-[13px] font-bold text-soft">{label}</span>
      <strong className="mt-1 block font-display text-[22px]/[1.3] font-normal">{children}</strong>
    </div>
  )
}
