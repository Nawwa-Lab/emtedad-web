'use client'

import { AnimatedNumber } from '@/components/AnimatedNumber'
import { ProgressMeter } from '@/components/ProgressMeter'
import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Link } from '@/i18n/navigation'
import BalanceIcon from '@/icons/balance.svg'
import CirclesIcon from '@/icons/circles.svg'
import DnaIcon from '@/icons/dna.svg'
import { DISPLAY_TIME_ZONE, formatNumber } from '@/lib/utils'
import { cn } from 'cn'
import { ChevronRight } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import type { CycleRow, Pool } from './data'

const cardClass =
  'mb-[26px] rounded-panel border-3 border-ink bg-surface p-[28px_30px] shadow-[6px_6px_0] shadow-ink'
const cardTitleClass = 'flex items-center gap-[13px] font-display text-[30px]/[1.2]'
const cardSubClass = 'mt-2 max-w-[790px] font-body text-[16.5px]/[1.95] font-medium text-soft'

export type HakimaViewProps = {
  organization: string
  period: string
  balance: number
  sharePercent: number
  circulating: number
  maxSharePercent: number
  decayPercent: number
  maxDecayPercent: number
  cycle: number
  cycleBonus: number
  pools: Pool[]
  cycles: CycleRow[]
}

export default function HakimaView({
  organization,
  period,
  balance,
  sharePercent,
  circulating,
  maxSharePercent,
  decayPercent,
  maxDecayPercent,
  cycle,
  cycleBonus,
  pools,
  cycles,
}: HakimaViewProps) {
  const t = useTranslations('maktabHakima')
  const locale = useLocale()
  const number = (value: number) => formatNumber(value, { locale })
  const formattedPeriod = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: DISPLAY_TIME_ZONE,
  }).format(new Date(period))

  return (
    <RoleRouteGuard roles={['org_admin']}>
      <div className="-mx-1.5 -mt-0.5 -mb-3">
        <Link
          href="/maktab/balances"
          className="mb-4 inline-flex items-center gap-2.5 font-body text-[15.5px] font-bold text-ink no-underline transition-colors hover:text-red"
        >
          <span className="grid size-[38px] shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-surface p-[9px] shadow-[3px_3px_0] shadow-ink transition-[transform,box-shadow] duration-[120ms] hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0]">
            <ChevronRight className="size-full" strokeWidth={3.2} aria-hidden />
          </span>
          {t('back')}
        </Link>

        <header className="mb-2 flex flex-wrap items-end gap-5">
          <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1] max-[520px]:text-[40px]">
            {t('title')}
          </h1>
          <p className="pb-2.5 font-body text-[17px] font-medium text-soft">
            {t('description', { organization, period: formattedPeriod, subtitle: t('subtitle') })}
          </p>
        </header>

        <div className="grid grid-cols-1 gap-[18px] min-[901px]:grid-cols-[1.3fr_1fr_1fr]">
          <div className="rounded-panel border-3 border-ink bg-blue p-[24px_26px] text-surface shadow-[6px_6px_0] shadow-ink">
            <span className="mb-3.5 block size-[50px] rounded-[13px] border-[2.5px] border-ink bg-surface p-[7px] shadow-[2px_2px_0] shadow-ink">
              <Image src={BalanceIcon} alt="" className="size-full" />
            </span>
            <span className="block font-body text-[15px] font-bold text-surface/90">
              {t('summary.balance')}
            </span>
            <AnimatedNumber
              value={balance}
              className="mt-1.5 block font-display text-[58px]/[1.05] tabular-nums"
            />
            <span className="mt-2.5 block font-body text-[14.5px] font-semibold text-surface/90">
              {t('summary.balanceNote')}
            </span>
          </div>

          <div className="rounded-panel border-3 border-ink bg-surface p-[24px_26px] shadow-[6px_6px_0] shadow-ink">
            <span className="block font-body text-[15px] font-bold text-soft">
              {t('summary.share')}
            </span>
            <span className="mt-1.5 block font-display text-[58px]/[1.05] tabular-nums">
              {number(sharePercent)}
              <small className="ms-1.5 font-body text-[20px] font-normal text-soft">
                {t('percent')}
              </small>
            </span>
            <span className="mt-2.5 block font-body text-[14.5px] font-semibold text-soft">
              {t.rich('summary.shareNote', {
                circulating: number(circulating),
                max: number(maxSharePercent),
                br: () => <br />,
              })}
            </span>
          </div>

          <div className="rounded-panel border-3 border-ink bg-surface p-[24px_26px] shadow-[6px_6px_0] shadow-ink">
            <span className="block font-body text-[15px] font-bold text-soft">
              {t('summary.decay')}
            </span>
            <span className="mt-1.5 block font-display text-[58px]/[1.05] tabular-nums">
              {number(decayPercent)}
              <small className="ms-1.5 font-body text-[20px] font-normal text-soft">
                {t('percent')}
              </small>
            </span>
            <span className="mt-2.5 block font-body text-[14.5px] font-semibold text-soft">
              {t.rich('summary.decayNote', {
                cycle: number(cycle),
                max: number(maxDecayPercent),
                br: () => <br />,
              })}
            </span>
          </div>
        </div>

        <section className={cn(cardClass, 'mt-[28px]')}>
          <h2 className={cardTitleClass}>
            <span className="size-[38px] shrink-0">
              <Image src={CirclesIcon} alt="" className="size-full" />
            </span>
            {t('pools.title')}
          </h2>
          <p className={cardSubClass}>{t('pools.description')}</p>
          {pools.map((pool) => (
            <div
              key={pool.id}
              className="flex flex-wrap items-center gap-4 border-b-[2.5px] border-dashed border-ink/25 py-4 last:border-0"
            >
              <span className="min-w-[210px] flex-1 font-body text-[15.5px]/[1.8] font-semibold">
                <b className="block font-display text-[21px]/[1.3] font-normal">
                  {t(`pools.items.${pool.id}.title`)}
                </b>
                {t(`pools.items.${pool.id}.description`, {
                  share: number(pool.sharePercent),
                })}
              </span>
              <ProgressMeter
                percent={pool.fill}
                className="min-w-[150px] flex-1"
                trackClassName="bg-blue"
              />
              <span className="min-w-24 shrink-0 text-start font-display text-[28px] tabular-nums">
                {number(pool.amount)}
              </span>
            </div>
          ))}
        </section>

        <section className={cardClass}>
          <h2 className={cardTitleClass}>
            <span className="size-[38px] shrink-0">
              <Image src={DnaIcon} alt="" className="size-full" />
            </span>
            {t('cycles.title')}
          </h2>
          <p className={cardSubClass}>
            {t('cycles.description', {
              bonus: number(cycleBonus),
              max: number(maxDecayPercent),
            })}
          </p>
          {cycles.map((row) => (
            <div
              key={row.id}
              className="flex flex-wrap items-center gap-4 border-b-[2.5px] border-dashed border-ink/25 py-4 last:border-0"
            >
              <span className="w-24 shrink-0 font-display text-[22px]">
                {t('cycles.cycleLabel', { cycle: number(Number(row.id)) })}
              </span>
              <span className="min-w-[220px] flex-1 font-body text-[15.5px]/[1.8] font-semibold text-soft">
                <b className="text-ink">{t(`cycles.stateLabels.${row.state}`)}</b>
                {' — '}
                {row.state === 'full' && row.withSurvey
                  ? t('cycles.stateDetails.fullSurvey')
                  : t(`cycles.stateDetails.${row.state}`, {
                      voted: number(row.voted ?? 0),
                      votes: number(row.votes ?? 0),
                    })}
              </span>
              <span
                className={cn(
                  'inline-block shrink-0 rounded-full border-[2.5px] border-ink px-3.5 py-[5px] font-body text-[13.5px] font-extrabold',
                  row.tagTone === 'ok' ? 'bg-gold' : 'bg-red text-surface',
                )}
              >
                {row.tagKey === 'decayed'
                  ? t('cycles.tags.decayed', { percent: number(decayPercent) })
                  : row.tagKey === 'thirty'
                    ? t('cycles.tags.thirty', {
                        amount: number(cycleBonus),
                      })
                    : t(`cycles.tags.${row.tagKey}`)}
              </span>
              <span
                className={cn(
                  'shrink-0 font-display text-[22px] tabular-nums',
                  typeof row.amount === 'number' && row.amount < 0 && 'text-red',
                )}
              >
                {row.amount === null
                  ? '—'
                  : row.amount < 0
                    ? `−${number(-row.amount)}`
                    : number(row.amount)}
              </span>
            </div>
          ))}
        </section>
      </div>
    </RoleRouteGuard>
  )
}
