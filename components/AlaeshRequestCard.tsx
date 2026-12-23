'use client'

import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Link } from '@/i18n/navigation'
import StarIcon from '@/icons/star.svg'
import { formatNumber } from '@/lib/utils'
import type { AlaeshResponder } from '@/services/alaesh'
import type { Badge } from '@/services/members/types'
import { cn } from 'cn'
import { Maximize2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'

export type AlaeshMarket = 'namliya' | 'khalis' | 'public'
export type AlaeshReplyStatus = 'open' | 'converted' | 'withdrawn'

export type AlaeshRequestCardData = {
  id: string
  market: AlaeshMarket
  badge?: Badge
  replies: number
  value: number
  taxPercent: number
  state: AlaeshReplyStatus
  title: string
  description: string
  category: string
  providerName: string
  publishedLabel: string
  timeframeLabel: string
  timeframeShortLabel: string
  conversationId?: string | null
  exchangeId?: string | null
}

type CardMode = 'browse' | 'mine'

export function AlaeshRequestCard({
  request,
  mode,
  onExpand,
  onWithdraw,
  onIncreaseValue,
  onRepublish,
  withdrawing = false,
  increasing = false,
  republishing = false,
}: {
  request: AlaeshRequestCardData
  mode: CardMode
  onExpand: (request: AlaeshRequestCardData) => void
  onWithdraw?: (request: AlaeshRequestCardData) => void
  onIncreaseValue?: (request: AlaeshRequestCardData) => void
  onRepublish?: (request: AlaeshRequestCardData) => void
  withdrawing?: boolean
  increasing?: boolean
  republishing?: boolean
}) {
  const t = useTranslations('alaesh')
  const global = useTranslations('global')
  const locale = useLocale()
  const n = (value: number) => formatNumber(value, { locale })
  const detailHref = `/alaesh-andak/request/${request.id}`

  return (
    <article className="relative flex min-h-0 flex-col rounded-panel border-[3px] border-ink bg-surface p-6 shadow-[6px_6px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-1 hover:rotate-[0.3deg] hover:shadow-[9px_11px_0] max-[520px]:p-5">
      <button
        type="button"
        onClick={() => onExpand(request)}
        aria-label={t('actions.expand')}
        className="absolute top-3.5 inset-e-3.5 z-10 grid size-10.5 place-items-center rounded-field border-[2.5px] border-ink bg-paper shadow-[3px_3px_0] shadow-ink hover:translate-x-px hover:translate-y-px hover:bg-gold hover:shadow-[1px_1px_0] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue"
      >
        <Maximize2 className="size-5" strokeWidth={2.6} />
      </button>

      <span className="mb-3.5 w-fit rounded-full border-[2.5px] border-ink bg-blue px-3.75 py-1.25 font-body text-[13px] font-bold text-surface">
        {request.category}
      </span>
      <h2 className="pe-11 font-display text-[28px]/[1.3] max-[520px]:text-2xl">{request.title}</h2>
      <p className="mt-2.5 line-clamp-2 font-body text-base/[1.85] font-medium text-soft">
        {request.description}
      </p>

      <div className="mt-auto flex flex-col gap-2.25 border-t-[2.5px] border-dashed border-ink/30 pt-4 font-body text-[14.5px] font-semibold text-soft">
        {mode === 'browse' ? (
          <span className="flex flex-wrap items-center gap-2">
            <span className="grid size-6.5 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper font-display text-xs/[1] text-ink">
              {request.providerName.charAt(0)}
            </span>
            <strong className="font-extrabold text-ink">{request.providerName}</strong>
            {request.badge && (
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-gold px-2.5 py-0.5 text-xs font-extrabold text-ink">
                <Image src={StarIcon} alt="" className="size-4" />
                {global(`badges.${request.badge}`)}
              </span>
            )}
          </span>
        ) : (
          <span>{request.publishedLabel}</span>
        )}
        {mode === 'browse' ? (
          <span>
            {request.publishedLabel} ·{' '}
            <strong className="font-extrabold text-ink">
              {request.replies
                ? t('card.replySummary', { count: n(request.replies) })
                : t('card.noReplies')}
            </strong>
          </span>
        ) : (
          <span
            className={cn(
              'w-fit rounded-full border-[2.5px] border-ink px-3 py-0.75 text-[13.5px] font-extrabold text-ink',
              request.state === 'withdrawn' ? 'border-dashed bg-surface text-soft' : 'bg-gold',
            )}
          >
            {request.state === 'converted'
              ? t('card.converted')
              : request.state === 'withdrawn'
                ? t('card.withdrawn')
                : request.replies
                  ? t('card.replySummary', { count: n(request.replies) })
                  : t('card.noReplies')}
          </span>
        )}
        <span>{request.timeframeLabel}</span>
      </div>

      <div className="mt-3.5 flex items-end border-t-[2.5px] border-dashed border-ink pt-3.75">
        {request.value === 0 ? (
          <span className="me-auto font-display text-[36px]/[1] text-red">{global('free')}</span>
        ) : (
          <span className="me-auto font-display text-[36px]/[1] flex gap-2 items-center">
            <span>{n(request.value)}</span>
            <small className="text-base text-red">{global('currency')}</small>
            <span className="mt-1 block font-body text-[16px] font-bold text-soft">
              {t('card.tax', { percent: n(request.taxPercent) })}
            </span>
          </span>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap gap-2.25">
        {mode === 'browse' ? (
          <>
            <Link href={detailHref} className={buttonVariants({ size: 'sm' })}>
              {t('actions.iHave')}
            </Link>
            <Link
              href={detailHref}
              className={buttonVariants({ variant: 'outline', size: 'sm', effect: 'flat' })}
            >
              {t('actions.viewRequest')}
            </Link>
          </>
        ) : request.state === 'converted' && request.exchangeId ? (
          <>
            <Link
              href={`/exchange/${request.exchangeId}/conversation`}
              className={buttonVariants({ variant: 'outline', size: 'sm', effect: 'flat' })}
            >
              {t('actions.viewExchange')}
            </Link>
            <Link
              href={`/exchange/${request.exchangeId}/agreement`}
              className={buttonVariants({ variant: 'outline', size: 'sm', effect: 'flat' })}
            >
              {t('actions.viewAgreement')}
            </Link>
          </>
        ) : request.state === 'withdrawn' ? (
          <Button
            size="sm"
            variant="outline"
            effect="flat"
            disabled={republishing}
            loading={republishing}
            onClick={() => onRepublish?.(request)}
          >
            {t('actions.republish')}
          </Button>
        ) : (
          <>
            {request.replies > 0 && (
              <Button size="sm" onClick={() => onExpand(request)}>
                {t('actions.viewReplies')}
              </Button>
            )}
            <Link
              href={`/alaesh-andak/request/create?id=${request.id}`}
              className={buttonVariants({ variant: 'outline', size: 'sm', effect: 'flat' })}
            >
              {t('actions.edit')}
            </Link>
            {request.replies === 0 && (
              <Button
                size="sm"
                variant="outline"
                effect="flat"
                loading={increasing}
                onClick={() => onIncreaseValue?.(request)}
              >
                {t('actions.increaseValue')}
              </Button>
            )}
            <Button
              size="sm"
              variant="destructive"
              effect="flat"
              loading={withdrawing}
              onClick={() => onWithdraw?.(request)}
            >
              {t('actions.withdraw')}
            </Button>
          </>
        )}
      </div>
    </article>
  )
}

export function AlaeshRequestDialog({
  request,
  mode,
  responders = [],
  respondersLoading = false,
  selectedResponseId,
  convertingId,
  onOpenChange,
  onPrimaryAction,
  onSecondaryAction,
  onSelectResponse,
  onChooseProvider,
}: {
  request: AlaeshRequestCardData | null
  mode: CardMode
  responders?: AlaeshResponder[]
  respondersLoading?: boolean
  selectedResponseId?: string | null
  convertingId?: string | null
  onOpenChange: (open: boolean) => void
  onPrimaryAction?: () => void
  onSecondaryAction?: () => void
  onSelectResponse?: (responseId: string) => void
  onChooseProvider?: (responseId: string) => void
}) {
  const t = useTranslations('alaesh')
  const global = useTranslations('global')
  const dialog = useTranslations('dialog')
  const locale = useLocale()
  const n = (value: number) => formatNumber(value, { locale })

  if (!request) return null

  const valueFact = [
    t('dialog.value'),
    request.value === 0 ? global('free') : `${n(request.value)} ${global('currency')}`,
  ]
  const timeframeFact = [t('dialog.timeframe'), request.timeframeShortLabel]
  const repliesFact = [
    t('dialog.replies'),
    mode === 'browse'
      ? t('dialog.repliesUntilNow', { count: n(request.replies) })
      : n(request.replies),
  ]
  const facts =
    mode === 'browse'
      ? [valueFact, timeframeFact, repliesFact]
      : [valueFact, repliesFact, timeframeFact]

  const selected = responders.find((response) => response.responseId === selectedResponseId)

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent closeLabel={dialog('close')} className="sm:w-[min(760px,94vw)]">
        <span className="mb-3 w-fit rounded-full border-[2.5px] border-ink bg-blue px-3.75 py-1.25 font-body text-[13px] font-bold text-surface">
          {request.category} · {t(`markets.${request.market}`)}
        </span>
        <DialogTitle>{request.title}</DialogTitle>
        <DialogDescription>
          {mode === 'mine'
            ? t('dialog.ownerBody', {
                count: n(request.replies),
                market: t(`markets.${request.market}Short`),
              })
            : request.description}
        </DialogDescription>

        <div className="grid gap-3.5 min-[601px]:grid-cols-3">
          {facts.map(([label, value], index) => (
            <div
              key={label}
              className={cn(
                'rounded-card border-[2.5px] border-ink bg-paper p-4',
                index === 0 && 'bg-gold',
              )}
            >
              <span className="block font-body text-[13px] font-bold text-soft">{label}</span>
              <strong className="mt-1 block font-display text-[22px]/[1.3] font-normal">
                {value}
              </strong>
            </div>
          ))}
        </div>

        {mode === 'mine' && (
          <section className="mt-6">
            <h3 className="font-display text-[22px] text-red">{t('dialog.responders')}</h3>
            {respondersLoading ? (
              <p className="mt-2 font-body text-base font-medium text-soft">
                {t('myPosts.loadingReplies')}
              </p>
            ) : responders.length === 0 ? (
              <p className="mt-2 font-body text-base font-medium text-soft">
                {t('detail.responsesEmpty')}
              </p>
            ) : (
              <ul className="mt-2">
                {responders.map((response) => {
                  const isSelected = response.responseId === selectedResponseId
                  return (
                    <li
                      key={response.responseId}
                      className="relative mb-1.5 ps-5.5 font-body text-base/[1.95] font-medium text-soft before:absolute before:top-3 before:inset-s-0.5 before:size-2.25 before:rounded-full before:border-2 before:border-ink before:bg-gold"
                    >
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        disabled={response.selected || request.state !== 'open'}
                        onClick={() => onSelectResponse?.(response.responseId)}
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
        )}

        <section className="mt-6">
          <h3 className="font-display text-[22px] text-red">{t('dialog.provider')}</h3>
          <div className="mt-2 flex items-center gap-3 rounded-card border-[2.5px] border-ink bg-paper px-4.5 py-3.5">
            <span className="grid size-12 place-items-center rounded-field border-[2.5px] border-ink bg-gold font-display text-xl shadow-[2px_2px_0] shadow-ink">
              {request.providerName.charAt(0)}
            </span>
            <strong className="flex-1 font-display text-[22px] font-normal">
              {request.providerName}
            </strong>
            {request.badge && (
              <span className="inline-flex items-center gap-1 rounded-full border-[2.5px] border-ink bg-gold px-2.5 py-0.5 text-xs font-extrabold">
                <Image src={StarIcon} alt="" className="size-4" />
                {global(`badges.${request.badge}`)}
              </span>
            )}
          </div>
        </section>

        <div className="mt-6 flex flex-wrap gap-3 border-t-[3px] border-dashed border-ink pt-5">
          {(mode === 'browse' || request.state === 'open') && (
            <Button
              loading={Boolean(convertingId)}
              disabled={mode === 'mine' && (!selected || selected.selected)}
              onClick={() =>
                mode === 'mine'
                  ? selected && onChooseProvider?.(selected.responseId)
                  : onPrimaryAction?.()
              }
            >
              {mode === 'mine' ? t('actions.chooseProvider') : t('actions.iHave')}
            </Button>
          )}
          {mode === 'browse' && (
            <Button variant="outline" effect="flat" onClick={onSecondaryAction}>
              {t('actions.askQuestion')}
            </Button>
          )}
          <DialogClose render={<Button variant="outline" effect="flat" />}>
            {t('actions.close')}
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}
