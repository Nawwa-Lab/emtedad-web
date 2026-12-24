'use client'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import { Link } from '@/i18n/navigation'
import CirclesIcon from '@/icons/circles.svg'
import HandIcon from '@/icons/hand.svg'
import KeyIcon from '@/icons/key.svg'
import LanternIcon from '@/icons/lantern.svg'
import StarIcon from '@/icons/star.svg'
import WaveIcon from '@/icons/wave.svg'
import { formatNumber } from '@/lib/utils'
import { formatDate } from '@/lib/utils/date-time'
import { ratingsApi } from '@/services/ratings/api'
import type { BadgeLevel, SubmitEvaluationInput } from '@/services/ratings/types'
import { ApiError } from '@/services/http/error'
import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useRef, useState } from 'react'

export type ExchangeRatingData = {
  exchangeId: string
  ratedRole: 'provider' | 'recipient'
  counterpartyName: string
  counterpartyHref: string
  value: number
  closedOn: string | null
  criteria: readonly string[]
}

const seals: { key: BadgeLevel; icon: typeof StarIcon }[] = [
  { key: 'elite', icon: StarIcon },
  { key: 'pro', icon: HandIcon },
  { key: 'basic', icon: WaveIcon },
]

const promptKeys = ['gains', 'advice', 'smooth', 'challenges', 'recommend'] as const

const sheetClass =
  'mb-5.5 rounded-panel border-3 border-ink bg-surface px-7 py-6.5 shadow-[6px_6px_0] shadow-ink'
const sheetTitleClass =
  'flex flex-wrap items-center gap-3.25 font-display text-[25px] leading-[1.25] font-normal'
const sheetIconClass = 'grid h-8.5 w-8 shrink-0 place-items-center overflow-hidden'
const sheetSubClass = 'mt-2.25 mb-5 font-body text-[16px] font-medium leading-[1.95] text-soft'

export function ExchangeRatingForm({ data }: { data: ExchangeRatingData }) {
  const router = useRouter()
  const t = useTranslations('exchangeRating')
  const tg = useTranslations('global')
  const locale = useLocale()
  const [overall, setOverall] = useState<BadgeLevel | null>(null)
  const [breakdownOpen, setBreakdownOpen] = useState(false)
  const breakdownRef = useRef<HTMLElement>(null)
  const [criteria, setCriteria] = useState<Partial<Record<string, BadgeLevel>>>({})
  const [prompts, setPrompts] = useState<Record<(typeof promptKeys)[number], string>>({
    gains: '',
    advice: '',
    smooth: '',
    challenges: '',
    recommend: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const n = (value: number) => formatNumber(value, { locale })
  const counterpartyName = data.counterpartyName

  const review = promptKeys
    .map((k) => prompts[k].trim())
    .filter(Boolean)
    .join('\n\n')
  const reviewInvalid = review.length > 0 && (review.length < 10 || review.length > 2000)
  const missing = data.criteria.filter((criterion) => !criteria[criterion]).length
  const ready = Boolean(overall) && (!breakdownOpen || missing === 0) && !reviewInvalid

  const hint = !overall
    ? t('hintSelectOverall')
    : breakdownOpen && missing > 0
      ? t('hintCompleteBreakdown')
      : review.length > 0 && review.length < 10
        ? t('hintReviewShort')
        : review.length > 2000
          ? t('hintReviewLong')
          : null

  const toggleBreakdown = () => {
    const next = !breakdownOpen
    setBreakdownOpen(next)
    if (!next) setCriteria({})
    else
      requestAnimationFrame(() =>
        breakdownRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
      )
  }

  const submit = async () => {
    if (!ready || !overall || submitting) return
    setSubmitting(true)
    try {
      await ratingsApi.submit({
        exchangeId: data.exchangeId,
        overallBadge: overall,
        criterionBadges: breakdownOpen
          ? (criteria as SubmitEvaluationInput['criterionBadges'])
          : undefined,
        review: review || undefined,
      })
      toast.add({ title: t('submitted') })
      router.refresh()
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        toast.add({ title: t('alreadyRated.title') })
        router.refresh()
      } else {
        toast.add({ title: t('submitError') })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-245">
      <Link
        href={`/exchange/${data.exchangeId}/chat`}
        className="mb-4 inline-flex items-center gap-2.5 font-body text-[15.5px] font-bold text-ink"
      >
        <span className="grid size-9.5 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-surface p-2.25 text-ink shadow-[3px_3px_0] shadow-ink">
          <ChevronLeft className="h-full w-full rtl:rotate-180" strokeWidth={3.2} />
        </span>
        <span className="hover:text-red">{t('back')}</span>
      </Link>

      <div className="mb-6.5 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1.14] font-normal max-[520px]:text-[40px]">
          {t(`titles.${data.ratedRole}`)}
        </h1>
        {data.closedOn && (
          <p className="pb-1.5 font-body text-[17px] font-medium text-soft">
            {t('closedOn', {
              date: formatDate(data.closedOn, {
                locale,
                day: 'numeric',
                month: 'long',
                year: undefined,
              }),
            })}
          </p>
        )}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-panel border-3 border-ink bg-surface px-6 py-5 shadow-[6px_6px_0] shadow-ink">
        <span className="grid size-14.5 shrink-0 place-items-center rounded-full border-3 border-ink bg-gold font-display text-[25px] leading-none shadow-[3px_3px_0] shadow-ink">
          {Array.from(counterpartyName)[0]}
        </span>
        <div className="min-w-45 flex-1">
          <span className="block font-body text-[12.5px] font-bold text-soft">
            {t(`rateLabels.${data.ratedRole}`)}
          </span>
          <b className="mt-1 block font-display text-[25px] leading-[1.2] font-normal">
            <Link
              href={data.counterpartyHref}
              className="inline border-b-[2.5px] border-red pb-px font-extrabold text-ink hover:text-red"
            >
              {counterpartyName}
            </Link>
          </b>
          {data.value > 0 && (
            <p className="mt-1.25 font-body text-[14px] font-semibold leading-[1.7] text-soft">
              {n(data.value)} {tg('currency')}
            </p>
          )}
        </div>
      </div>

      <section className={sheetClass}>
        <h2 className={sheetTitleClass}>
          <span className={sheetIconClass}>
            <Image src={StarIcon} alt="" className="h-auto max-h-full w-auto max-w-full" />
          </span>
          {t('overallTitle')}
        </h2>
        <p className={sheetSubClass}>{t('overallSubtitle')}</p>

        <div
          role="radiogroup"
          aria-label={t('overallTitle')}
          className="mt-1.5 grid grid-cols-3 gap-3.5 max-[620px]:grid-cols-1"
        >
          {seals.map(({ key, icon }) => {
            const selected = overall === key

            return (
              <label
                key={key}
                className={cn(
                  'relative block cursor-pointer rounded-panel border-3 border-ink px-4 py-5.5 text-center',
                  'max-[620px]:flex max-[620px]:items-center max-[620px]:gap-3.5 max-[620px]:px-4.5 max-[620px]:py-4 max-[620px]:text-start',
                  selected ? 'bg-gold shadow-[6px_6px_0] shadow-ink' : 'bg-paper',
                )}
              >
                <input
                  type="radio"
                  name="overall"
                  value={key}
                  checked={selected}
                  onChange={() => setOverall(key)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    'mx-auto mb-2.75 grid size-11.5 place-items-center overflow-hidden max-[620px]:mx-0',
                    selected ? 'opacity-100' : 'opacity-60',
                  )}
                >
                  <Image src={icon} alt="" className="h-auto max-h-full w-auto max-w-full" />
                </span>
                <b className="block font-display text-[24px] leading-tight font-normal">
                  {tg(`badges.${key}`)}
                </b>
                <span
                  className={cn(
                    'mt-1.5 block font-body text-[12.5px] font-semibold leading-[1.7]',
                    selected ? 'text-ink/75' : 'text-soft',
                  )}
                >
                  {t(`sealDescriptions.${key}`)}
                </span>
              </label>
            )
          })}
        </div>
      </section>

      <div className="mb-5 flex flex-wrap items-center gap-3.5 rounded-panel border-3 border-dashed border-ink bg-surface px-5.5 py-4.5">
        <div className="min-w-47.5 flex-1">
          <b className="block font-display text-[21px] leading-[1.3] font-normal">
            {t('toggleTitle')}
          </b>
          <p className="mt-1.25 font-body text-[13.5px] font-semibold leading-[1.75] text-soft">
            {t('toggleBody')}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={toggleBreakdown}
          className="h-auto bg-surface px-5.5 py-2.5 text-[15px]"
        >
          {breakdownOpen ? t('closeBreakdown') : t('openBreakdown')}
        </Button>
      </div>

      {breakdownOpen && (
        <section ref={breakdownRef} className={sheetClass}>
          <h2 className={sheetTitleClass}>
            <span className={sheetIconClass}>
              <Image src={CirclesIcon} alt="" className="h-auto max-h-full w-auto max-w-full" />
            </span>
            {t('breakdownTitle')}
          </h2>
          <p className={sheetSubClass}>{t('breakdownSubtitle')}</p>

          {data.criteria.map((criterion) => {
            const isMissing = !criteria[criterion]

            return (
              <div
                key={criterion}
                className={cn(
                  'mb-3 flex flex-wrap items-center gap-4 rounded-card border-[2.5px] px-4.5 py-3.75',
                  isMissing ? 'border-red bg-tint' : 'border-ink bg-paper',
                )}
              >
                <span className="min-w-45 flex-1 font-body text-[15px] font-bold leading-[1.6]">
                  {t(`criteria.${criterion}`)}
                </span>
                <span
                  role="radiogroup"
                  aria-label={t(`criteria.${criterion}`)}
                  className="flex flex-wrap gap-2"
                >
                  {seals.map(({ key }) => {
                    const selected = criteria[criterion] === key

                    return (
                      <label
                        key={key}
                        className={cn(
                          'relative inline-flex cursor-pointer items-center whitespace-nowrap rounded-full border-[2.5px] border-ink px-3.75 py-1.5 font-display text-[16px]',
                          selected ? 'bg-ink text-surface' : 'bg-surface',
                        )}
                      >
                        <input
                          type="radio"
                          name={criterion}
                          value={key}
                          checked={selected}
                          onChange={() =>
                            setCriteria((current) => ({ ...current, [criterion]: key }))
                          }
                          className="sr-only"
                        />
                        {tg(`badges.${key}`)}
                      </label>
                    )
                  })}
                </span>
              </div>
            )
          })}

          {missing > 0 && (
            <div className="mt-4 flex items-start gap-3.25 rounded-card border-3 border-ink bg-red px-4.5 py-3.75 text-surface">
              <span className="grid h-7 w-6.5 shrink-0 place-items-center overflow-hidden">
                <Image src={KeyIcon} alt="" className="h-auto max-h-full w-auto max-w-full" />
              </span>
              <p className="font-body text-[14px] font-semibold leading-[1.85]">
                {t.rich('missingNote', {
                  count: missing,
                  b: (chunks) => <b className="font-extrabold">{chunks}</b>,
                })}
              </p>
            </div>
          )}

          <div className="mt-4.5 flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={toggleBreakdown}
              className="h-auto bg-surface px-5.5 py-2.5 text-[15px]"
            >
              {t('clearBreakdown')}
            </Button>
          </div>
        </section>
      )}

      <section className={sheetClass}>
        <h2 className={sheetTitleClass}>
          <span className={sheetIconClass}>
            <Image src={LanternIcon} alt="" className="h-auto max-h-full w-auto max-w-full" />
          </span>
          {t('promptsTitle')}
        </h2>
        <p className={sheetSubClass}>{t('promptsSubtitle')}</p>

        <div className="flex flex-col gap-4">
          {promptKeys.map((key) => (
            <div
              key={key}
              className="rounded-card border-[2.5px] border-ink bg-paper px-4.25 py-3.75"
            >
              <label
                htmlFor={`prompt-${key}`}
                className="mb-2.5 block font-body text-[14.5px] font-extrabold leading-[1.6]"
              >
                {t(`prompts.${key}`)}
              </label>
              <Textarea
                id={`prompt-${key}`}
                value={prompts[key]}
                onChange={(event) =>
                  setPrompts((current) => ({ ...current, [key]: event.target.value }))
                }
                placeholder={t('optional')}
                maxLength={2000}
                className="min-h-19 rounded-field border-[2.5px] bg-surface px-3.75 py-3 text-[15px] font-medium focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue"
              />
            </div>
          ))}
        </div>
      </section>

      <section className={sheetClass}>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={() => void submit()}
            disabled={!ready || submitting}
            className="h-auto px-6.5 py-2.75 text-[16px] disabled:border-ink/45 disabled:bg-[#cfc4ac] disabled:text-ink/50 disabled:opacity-100 disabled:shadow-[4px_4px_0_rgba(26,23,20,0.35)] max-[520px]:px-5 max-[520px]:py-2.5 max-[520px]:text-[15px]"
          >
            {t('submit')}
          </Button>
          <Link
            href={`/exchange/${data.exchangeId}/chat`}
            className="inline-flex items-center justify-center rounded-full border-[2.5px] border-ink bg-surface px-5.5 py-2.5 font-body text-[15px] font-bold text-ink hover:bg-gold"
          >
            {t('notNow')}
          </Link>
          {hint && (
            <span className="mt-1.75 min-w-45 flex-1 font-body text-[13.5px] font-semibold leading-[1.7] text-soft">
              {hint}
            </span>
          )}
        </div>
      </section>
    </div>
  )
}
