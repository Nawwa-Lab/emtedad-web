'use client'

import { AnimatedNumber } from '@/components/AnimatedNumber'
import { ProgressMeter } from '@/components/ProgressMeter'
import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { EmptyState } from '@/components/ui/empty-state'
import { Link } from '@/i18n/navigation'
import BalanceIcon from '@/icons/balance.svg'
import DnaIcon from '@/icons/dna.svg'
import PlantIcon from '@/icons/plant.svg'
import WaveIcon from '@/icons/wave.svg'
import { formatNumber } from '@/lib/utils'
import { cn } from 'cn'
import { ChevronRight } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useEffect, useState } from 'react'

const cardClass =
  'mb-[26px] rounded-panel border-3 border-ink bg-surface p-[28px_30px] shadow-[6px_6px_0] shadow-ink'
const cardTitleClass = 'flex items-center gap-[13px] font-display text-[30px]/[1.2]'
const cardSubClass = 'mt-2 max-w-[760px] font-body text-[16.5px]/[1.95] font-medium text-soft'

export type ActivityMember = { id: string; name: string; hours: number | null }
export type ChartEntry = { month: string; value: number; height: number }
export type DecayRow = {
  id: string
  tagTone: 'ok' | 'warn'
  amount: number
  muted?: boolean
  firstDecayMonths?: number
  closestDecayRate?: number
}

export type LastTransaction = {
  amount: number
  counterpartyName: string
  date: string
}

export type ShahamhamViewProps = {
  organization: string
  balance: number
  earnedThisMonth: number
  totalEarned: number
  exchangesThisMonth: number
  lastTransaction: LastTransaction | null
  joinedAt: string | null
  chartEntries: ChartEntry[]
  decayRows: DecayRow[]
  activityMembers: ActivityMember[]
}

function MonthChart({ entries }: { entries: ChartEntry[] }) {
  const locale = useLocale()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 30)
    return () => window.clearTimeout(timer)
  }, [])

  const monthName = (month: string) =>
    new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', { month: 'long' }).format(
      new Date(month),
    )

  if (entries.length === 0) return null

  return (
    <div className="mt-[26px] flex items-end gap-3.5 max-[620px]:gap-2">
      {entries.map((entry, index) => (
        <div key={entry.month} className="flex flex-1 flex-col items-center gap-[9px]">
          <span className="font-display text-[21px]/[1] tabular-nums max-[620px]:text-[17px]">
            {formatNumber(entry.value, { locale })}
          </span>
          <span className="flex h-[170px] w-full items-end justify-center max-[620px]:h-[132px]">
            <span
              className={cn(
                'block w-full max-w-[74px] rounded-t-[10px] border-[2.5px] border-ink bg-gold transition-[height] duration-[900ms] ease-[cubic-bezier(0.2,1.1,0.4,1)]',
                index === 0 && 'bg-red',
              )}
              style={{ height: mounted ? `${entry.height}%` : 0 }}
            />
          </span>
          <span
            className={cn(
              'font-body text-[14.5px] font-bold text-soft max-[620px]:text-[12.5px]',
              index === 0 && 'text-ink',
            )}
          >
            {monthName(entry.month)}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function ShahamhamView({
  organization,
  balance,
  earnedThisMonth,
  totalEarned,
  exchangesThisMonth,
  lastTransaction,
  joinedAt,
  chartEntries,
  decayRows,
  activityMembers,
}: ShahamhamViewProps) {
  const t = useTranslations('maktabBalanceDetails')
  const locale = useLocale()
  const number = (value: number) => formatNumber(value, { locale })

  const monthYear = (value: string | Date) =>
    new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
      month: 'long',
      year: 'numeric',
    }).format(typeof value === 'string' ? new Date(value) : value)

  const completed = activityMembers.filter((m) => m.hours !== null && m.hours > 0).length
  const total = activityMembers.length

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
            {t('description', { organization, period: monthYear(new Date()) })}
          </p>
        </header>

        <div className="mb-7 grid grid-cols-1 gap-[18px] min-[901px]:grid-cols-[1.3fr_1fr_1fr]">
          <div className="flex flex-col justify-start rounded-panel border-3 border-ink bg-red p-[24px_26px] text-surface shadow-[6px_6px_0] shadow-ink">
            <span className="mb-3.5 block size-[50px] rounded-[13px] border-[2.5px] border-ink bg-surface p-[7px] shadow-[2px_2px_0] shadow-ink">
              <Image src={PlantIcon} alt="" className="size-full" />
            </span>
            <span className="block font-body text-[15px] font-bold text-surface/90">
              {t('summary.current')}
            </span>
            <AnimatedNumber
              value={balance}
              className="mt-1.5 block font-display text-[58px]/[1.05] tabular-nums"
            />
            <span className="mt-auto block font-body text-[14.5px] font-semibold text-surface/90">
              {lastTransaction
                ? t('summary.lastMovement', {
                    amount: number(lastTransaction.amount),
                    organization: lastTransaction.counterpartyName,
                    when: new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
                      day: 'numeric',
                      month: 'long',
                    }).format(new Date(lastTransaction.date)),
                  })
                : t('summary.noMovement')}
            </span>
          </div>

          <div className="flex flex-col justify-start rounded-panel border-3 border-ink bg-surface p-[24px_26px] shadow-[6px_6px_0] shadow-ink">
            <span className="block font-body text-[15px] font-bold text-soft">
              {t('summary.earnedThisMonth')}
            </span>
            <span className="mt-1.5 block font-display text-[58px]/[1.05] tabular-nums">
              {earnedThisMonth > 0 ? `+${number(earnedThisMonth)}` : number(earnedThisMonth)}
            </span>
            <span className="mt-auto block font-body text-[14.5px] font-semibold text-soft">
              {earnedThisMonth > 0
                ? t('summary.earnedThisMonthNote', { count: number(exchangesThisMonth) })
                : t('summary.noEarningsYet')}
            </span>
          </div>

          <div className="flex flex-col justify-start rounded-panel border-3 border-ink bg-surface p-[24px_26px] shadow-[6px_6px_0] shadow-ink">
            <span className="block font-body text-[15px] font-bold text-soft">
              {t('summary.totalEarned')}
            </span>
            <span className="mt-1.5 block font-display text-[58px]/[1.05] tabular-nums">
              {number(totalEarned)}
            </span>
            {joinedAt && (
              <span className="mt-auto block font-body text-[14.5px] font-semibold text-soft">
                {t('summary.totalEarnedNote', { period: monthYear(joinedAt) })}
              </span>
            )}
          </div>
        </div>

        <section className={cardClass}>
          <h2 className={cardTitleClass}>
            <span className="size-[38px] shrink-0">
              <Image src={WaveIcon} alt="" className="size-full" />
            </span>
            {t('monthly.title')}
          </h2>
          <p className={cardSubClass}>{t('monthly.description')}</p>
          {chartEntries.length > 0 ? (
            <MonthChart entries={chartEntries} />
          ) : (
            <EmptyState
              icon={WaveIcon}
              title={t('monthly.emptyTitle')}
              description={t('monthly.emptyDescription')}
              className="mt-5"
            />
          )}
        </section>

        <section className={cardClass}>
          <h2 className={cardTitleClass}>
            <span className="size-9.5 shrink-0">
              <Image src={DnaIcon} alt="" className="size-full" />
            </span>
            {t('decay.title')}
          </h2>
          <p className={cardSubClass}>{t('decay.description')}</p>
          {decayRows.length > 0 ? (
            decayRows.map((row) => (
              <div
                key={row.id}
                className="flex flex-wrap items-center gap-4 border-b-[2.5px] border-dashed border-ink/25 py-4 last:border-0"
              >
                <span className="min-w-[210px] flex-1 font-body text-[16px]/[1.8] font-semibold">
                  <b className="block font-display text-[20px]/[1.3] font-normal">
                    {t(`decay.rows.${row.id}.title`)}
                  </b>
                  {t(`decay.rows.${row.id}.body`)}
                </span>
                <span
                  className={cn(
                    'inline-block shrink-0 rounded-full border-[2.5px] border-ink px-3.5 py-[5px] font-body text-[13px] font-extrabold',
                    row.tagTone === 'ok' ? 'bg-gold' : 'bg-red text-surface',
                  )}
                >
                  {row.id === 'due'
                    ? row.amount === 0
                      ? t('decay.tags.noDecay')
                      : t('decay.tags.hasDue')
                    : row.id === 'first'
                      ? t('decay.tags.inMonths', { count: row.firstDecayMonths ?? 0 })
                      : t('decay.tags.ratePerMonth', { rate: number(row.closestDecayRate ?? 0) })}
                </span>
                <span
                  className={cn(
                    'shrink-0 font-display text-[30px] tabular-nums',
                    row.muted && 'text-soft',
                  )}
                >
                  {number(row.amount)}
                </span>
              </div>
            ))
          ) : (
            <EmptyState
              icon={DnaIcon}
              title={t('decay.emptyTitle')}
              description={t('decay.emptyDescription')}
              className="mt-5"
            />
          )}
        </section>

        <section className={cardClass}>
          <h2 className={cardTitleClass}>
            <span className="size-[38px] shrink-0">
              <Image src={BalanceIcon} alt="" className="size-full" />
            </span>
            {t('activity.title')}
          </h2>
          <p className={cardSubClass}>
            {t.rich('activity.description', { b: (chunks) => <b>{chunks}</b> })}
          </p>
          {total > 0 ? (
            <>
              <div className="mt-[22px] flex flex-wrap items-center gap-4">
                <span className="font-display text-[52px]/[1] tabular-nums">
                  {number(completed)}
                </span>
                <span className="font-body text-[17px] font-semibold text-soft">
                  {t('activity.ofMembers', { total: number(total) })}
                </span>
                <ProgressMeter
                  percent={total > 0 ? (completed / total) * 100 : 0}
                  className="h-5 min-w-[200px] flex-1"
                />
                {completed < total && (
                  <span className="shrink-0 rounded-full border-[2.5px] border-ink bg-red px-3.5 py-[5px] font-body text-[13px] font-extrabold text-surface">
                    {t('activity.remaining', { count: total - completed })}
                  </span>
                )}
              </div>
              <div className="mt-[22px]">
                {activityMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex flex-wrap items-center gap-3.5 border-b-[2.5px] border-dashed border-ink/25 py-[13px] last:border-0"
                  >
                    <span className="flex min-w-[180px] flex-1 items-center gap-[11px] font-body text-[16px] font-bold">
                      <span className="grid size-[30px] shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-paper font-display text-[14px]/[1] text-ink">
                        {member.name.charAt(0)}
                      </span>
                      <Link
                        href={`/member/${member.id}`}
                        className="text-inherit no-underline transition-colors hover:text-blue"
                      >
                        {member.name}
                      </Link>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full border-[2.5px] border-ink px-3.5 py-[5px] font-body text-[14px] font-extrabold',
                        member.hours === null ? 'border-dashed bg-surface text-soft' : 'bg-gold',
                      )}
                    >
                      {member.hours === null
                        ? t('activity.notStarted')
                        : t('activity.hours', { count: member.hours })}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              icon={BalanceIcon}
              title={t('activity.emptyTitle')}
              description={t('activity.emptyDescription')}
              className="mt-5"
            />
          )}
        </section>
      </div>
    </RoleRouteGuard>
  )
}
