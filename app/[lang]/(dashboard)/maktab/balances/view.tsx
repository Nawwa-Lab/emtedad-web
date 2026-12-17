'use client'

import { AnimatedNumber } from '@/components/AnimatedNumber'
import { MaktabOfficeNav } from '@/components/MaktabOfficeNav'
import { ProgressMeter } from '@/components/ProgressMeter'
import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Link } from '@/i18n/navigation'
import BalanceIcon from '@/icons/balance.svg'
import CirclesIcon from '@/icons/circles.svg'
import HandIcon from '@/icons/hand.svg'
import KeyIcon from '@/icons/key.svg'
import PlantIcon from '@/icons/plant.svg'
import { formatNumber } from '@/lib/utils'
import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'

const cardBase =
  'relative flex min-h-[236px] flex-col rounded-panel border-3 border-ink bg-surface p-6 text-ink no-underline shadow-[6px_6px_0] shadow-ink transition-[transform,box-shadow] duration-[150ms]'
const cardLink =
  'hover:-translate-x-0.5 hover:-translate-y-1 hover:rotate-[-0.3deg] hover:shadow-[9px_11px_0]'
const labelClass = 'block font-body text-[15px] font-bold text-soft'
const valueClass = 'mt-1.5 block font-display text-[56px]/[1.05] tabular-nums'
const valueSuffixClass = 'ms-1.5 font-body text-[20px] font-normal text-soft'
const noteClass = 'mt-auto block pt-3 font-body text-[14px] font-semibold text-soft'

export type MemberCap = { id: string; name: string; used: number; cap: number }

export type BalancesViewProps = {
  organization: string
  shahamham: { balance: number; monthDelta: number; decay: number }
  credit: { limit: number; used: number }
  servicesCap: number
  servicesUsed: number
  members: MemberCap[]
}

export default function BalancesView({
  organization,
  shahamham,
  credit,
  servicesCap,
  servicesUsed,
  members,
}: BalancesViewProps) {
  const t = useTranslations('maktabBalances')
  const locale = useLocale()
  const number = (value: number) => formatNumber(value, { locale })
  const period = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  const perMember = members.length > 0 ? Math.round(servicesCap / members.length) : 0
  const closest = members[0] ?? null
  const remaining = closest ? closest.cap - closest.used : 0

  return (
    <RoleRouteGuard roles={['org_admin']}>
      <div className="-mx-1.5 -mt-0.5 -mb-3">
        <header className="mb-2 flex flex-wrap items-end gap-5">
          <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1] max-[520px]:text-[40px]">
            {t('title')}
          </h1>
          <p className="pb-2.5 font-body text-[17px] font-medium text-soft">
            {t('description', { organization, period })}
          </p>
        </header>

        <MaktabOfficeNav active="balances" />

        <div className="grid grid-cols-1 gap-4.5 min-[561px]:grid-cols-2 min-[1101px]:grid-cols-4">
          <Link
            href="/maktab/balances/shahamham"
            className={cn(cardBase, cardLink, 'bg-red text-surface')}
          >
            <span className="absolute end-4 top-4 grid size-[38px] place-items-center rounded-full border-[2.5px] border-ink bg-surface p-[9px] text-ink">
              <ChevronLeft className="size-full" strokeWidth={3.2} aria-hidden />
            </span>
            <span className="mb-3 block size-[50px] rounded-[13px] border-[2.5px] border-ink bg-surface p-[7px] shadow-[2px_2px_0] shadow-ink">
              <Image src={PlantIcon} alt="" className="size-full" />
            </span>
            <span className={cn(labelClass, 'text-surface/90')}>{t('shahamham.label')}</span>
            <AnimatedNumber value={shahamham.balance} className={valueClass} />
            <span className={cn(noteClass, 'text-surface/90')}>
              <b className="text-surface">
                {t('shahamham.notePrimary', { delta: number(shahamham.monthDelta) })}
              </b>
              <br />
              {t('shahamham.noteSecondary', { decay: number(shahamham.decay) })}
            </span>
          </Link>

          <div className={cardBase}>
            <span className="mb-3 block size-11">
              <Image src={KeyIcon} alt="" className="size-full" />
            </span>
            <span className={labelClass}>{t('credit.label')}</span>
            <span className={valueClass}>
              {number(credit.used)}
              <small className={valueSuffixClass}>/ {number(credit.limit)}</small>
            </span>
            <span className="mt-3 block">
              <ProgressMeter percent={credit.limit > 0 ? (credit.used / credit.limit) * 100 : 0} />
            </span>
            <span className={noteClass}>{t('credit.note')}</span>
          </div>

          <div className={cardBase}>
            <span className="mb-3 block size-11">
              <Image src={CirclesIcon} alt="" className="size-full" />
            </span>
            <span className={labelClass}>{t('services.label')}</span>
            <span className={valueClass}>
              {number(servicesUsed)}
              <small className={valueSuffixClass}>/ {number(servicesCap)}</small>
            </span>
            <span className="mt-3 block">
              <ProgressMeter percent={servicesCap > 0 ? (servicesUsed / servicesCap) * 100 : 0} />
            </span>
            <span className={noteClass}>
              {t('services.note', {
                per: number(perMember),
                members: number(members.length),
                remaining: number(servicesCap - servicesUsed),
              })}
            </span>
          </div>

          <div className={cn(cardBase, 'cursor-not-allowed bg-blue text-surface opacity-60')}>
            <span className="mb-3 block size-[50px] rounded-[13px] border-[2.5px] border-ink bg-surface p-[7px] shadow-[2px_2px_0] shadow-ink">
              <Image src={BalanceIcon} alt="" className="size-full" />
            </span>
            <span className={cn(labelClass, 'text-surface/90')}>{t('hakima.label')}</span>
            <span className={valueClass}>{t('hakima.comingSoon')}</span>
            <span className={cn(noteClass, 'text-surface/90')}>{t('hakima.comingSoonNote')}</span>
          </div>
        </div>

        {members.length > 0 && (
          <section className="mt-[26px] rounded-panel border-3 border-ink bg-surface p-[26px_28px] shadow-[6px_6px_0] shadow-ink">
            <h2 className="mb-1.5 flex items-center gap-3 font-display text-[28px]/[1.2]">
              <span className="size-[34px] shrink-0">
                <Image src={CirclesIcon} alt="" className="size-full" />
              </span>
              {t('cap.title')}
            </h2>
            <p className="mb-[18px] font-body text-[15px] font-semibold text-soft">
              {t('cap.description', { per: number(perMember) })}
            </p>
            {members.map((member) => (
              <div
                key={member.id}
                className="flex flex-wrap items-center gap-4 border-b-[2.5px] border-dashed border-ink/25 py-3.5 last:border-0"
              >
                <span className="flex w-[200px] shrink-0 items-center gap-[11px] font-body text-[16px] font-bold max-[620px]:w-full">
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
                <ProgressMeter
                  percent={(member.used / member.cap) * 100}
                  className="min-w-[140px] flex-1"
                />
                <span className="w-24 shrink-0 text-start font-display text-[22px] tabular-nums max-[620px]:w-auto max-[620px]:ms-auto">
                  {t('cap.value', { used: number(member.used), cap: number(member.cap) })}
                </span>
              </div>
            ))}
          </section>
        )}

        {closest && remaining < perMember * 0.2 && (
          <div className="mt-[26px] flex items-center gap-4 rounded-panel border-3 border-ink bg-gold px-6 py-5 shadow-[6px_6px_0] shadow-ink">
            <span className="flex size-11 shrink-0 items-center justify-center">
              <Image src={HandIcon} alt="" className="h-auto max-h-full w-auto max-w-full" />
            </span>
            <p className="min-w-[200px] flex-1 font-body text-[16px]/[1.9] font-semibold">
              <b className="font-display text-[18px]">{t('nudge.title', { name: closest.name })}</b>{' '}
              {t('nudge.body', { remaining: number(remaining) })}
            </p>
          </div>
        )}
      </div>
    </RoleRouteGuard>
  )
}
