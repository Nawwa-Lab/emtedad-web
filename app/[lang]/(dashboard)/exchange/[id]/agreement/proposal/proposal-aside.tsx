'use client'

import { Badge } from '@/components/ui/badge'
import KeyIcon from '@/icons/key.svg'
import { formatNumber } from '@/lib/utils'
import type { AgreementTerms } from '@/services/agreements/types'
import { cn } from 'cn'
import { TriangleAlert } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useWatch } from 'react-hook-form'
import { formatTermValue } from '../../_components/helpers'
import {
  MATERIAL_SUMMARY_FIELDS,
  SUMMARY_FIELDS,
  changedTerms,
  toTerms,
  type ProposalValues,
} from './terms'

export function ProposalAside({
  current,
  isMaterial,
}: {
  current: AgreementTerms
  isMaterial: boolean
}) {
  const t = useTranslations('agreements.proposal')
  const tm = useTranslations('messages')
  const locale = useLocale()
  const values = useWatch() as ProposalValues

  const next = toTerms(values, isMaterial)
  const changed = changedTerms(next, current)
  const changedCount = Object.keys(changed).length
  const show = (field: string, value: unknown) =>
    formatTermValue(field, value, locale, tm('shahamham'))

  const issues: { kind: 'missing' | 'clash'; key: string }[] = []
  for (const key of ['reason', 'deliverables', 'quantity', 'duration', 'hours'] as const) {
    if (!values[key]?.trim()) issues.push({ kind: 'missing', key })
  }
  if (values.startDate && values.endDate && values.endDate < values.startDate) {
    issues.push({ kind: 'clash', key: 'dates' })
  }

  const fields = isMaterial ? [...SUMMARY_FIELDS, ...MATERIAL_SUMMARY_FIELDS] : SUMMARY_FIELDS

  return (
    <aside className="flex min-w-[min(100%,280px)] flex-[2_1_340px] flex-col gap-[26px]">
      <section
        aria-labelledby="proposal-check-title"
        aria-live="polite"
        className={cn(
          'flex flex-col gap-3.5 rounded-panel border-3 border-ink px-[26px] pt-[22px] pb-6 shadow-[6px_6px_0] transition-colors',
          issues.length ? 'bg-tint shadow-red-dark' : 'bg-green-tint shadow-green',
        )}
      >
        <div className="flex items-center gap-3">
          <TriangleAlert aria-hidden className="size-[30px] shrink-0 text-ink" />
          <h2 id="proposal-check-title" className="flex-1 font-display text-[22px]/[1.3]">
            {t('review.title')}
          </h2>
          <Badge color={issues.length ? 'red' : 'green'} effect="flat" className="font-extrabold">
            {issues.length ? formatNumber(issues.length, { locale }) : '✓'}
          </Badge>
        </div>
        <p className="font-body text-[15px] font-medium">
          {issues.length ? t('review.incomplete') : t('review.clean')}
        </p>
        {issues.length > 0 && (
          <ul className="flex flex-col gap-2.5">
            {issues.map((issue) => (
              <li
                key={issue.key}
                className="flex items-start gap-3 rounded-field border-2 border-ink bg-surface px-3.5 py-2.5 font-body text-[15px] font-medium"
              >
                <Badge
                  color={issue.kind === 'clash' ? 'red' : 'gold'}
                  effect="flat"
                  size="sm"
                  className="shrink-0 text-[13px] font-bold"
                >
                  {t(`review.${issue.kind}`)}
                </Badge>
                <span>{t(`review.items.${issue.key}`)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-panel border-3 border-ink bg-surface px-[30px] pt-[26px] pb-5 shadow-[6px_6px_0] shadow-ink max-[760px]:px-[18px]">
        <h2 className="mb-2.5 font-display text-[22px]/[1.3]">{t('summary.title')}</h2>
        <dl className="font-body">
          {fields.map((field) => {
            const isChanged = field in changed
            return (
              <div
                key={field}
                className="flex items-baseline justify-between gap-4 border-b-2 border-dashed border-ink/20 py-[13px]"
              >
                <dt className="shrink-0 text-soft">{tm(`agreement.rows.${field}`)}</dt>
                <dd className="flex min-w-0 flex-wrap justify-end gap-x-2.5 gap-y-0.5 text-end font-semibold">
                  {isChanged && (
                    <s className="line-clamp-1 font-normal text-soft">
                      {show(field, current[field as keyof AgreementTerms])}
                    </s>
                  )}
                  <span className={cn('line-clamp-2', isChanged && 'text-red-dark')}>
                    {show(
                      field,
                      isChanged
                        ? next[field as keyof AgreementTerms]
                        : current[field as keyof AgreementTerms],
                    )}
                  </span>
                </dd>
              </div>
            )
          })}
        </dl>
        <p className="mt-3.5 font-body text-[15px] text-soft">
          {changedCount
            ? t('summary.changed', { count: formatNumber(changedCount, { locale }) })
            : t('summary.none')}
        </p>
      </section>

      <section className="flex items-center gap-5 rounded-panel border-3 border-ink bg-gold px-[26px] py-5 shadow-[6px_6px_0] shadow-ink">
        <Image src={KeyIcon} alt="" className="size-8 shrink-0" />
        <p className="font-body text-[16px]/[1.9]">
          <strong className="font-extrabold">{t('notice.bold')}</strong> {t('notice.body')}
        </p>
      </section>
    </aside>
  )
}
