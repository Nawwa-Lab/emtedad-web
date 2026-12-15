'use client'

import { formatNumber } from '@/lib/utils'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image, { type StaticImageData } from 'next/image'
import type { ReactNode } from 'react'
import { rateOptions } from '../data'

export const toEnglishDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

export function digitsOnly(value: string) {
  return toEnglishDigits(value).replace(/\D/g, '')
}

export const inputClassName =
  'placeholder:text-soft/60 placeholder:font-medium focus:outline-[3px] focus:outline-blue focus:outline-offset-2 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-blue focus-visible:outline-offset-2'

export function SectionTitle({ icon, children }: { icon: StaticImageData; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-3.25 font-display text-[27px] leading-[1.2]">
      <Image src={icon} alt="" width={36} height={36} className="size-9 shrink-0" />
      {children}
    </h2>
  )
}

export function RateButtons({
  value,
  onChange,
  label,
}: {
  value: number
  onChange: (value: number) => void
  label: string
}) {
  const locale = useLocale()
  return (
    <div className="flex flex-wrap gap-2.25" role="group" aria-label={label}>
      {rateOptions.map((rate: number) => (
        <button
          key={rate}
          type="button"
          aria-pressed={value === rate}
          onClick={() => onChange(rate)}
          className={cn(
            'size-13 cursor-pointer rounded-[14px] border-[2.5px] border-ink font-display text-[24px] leading-none shadow-[3px_3px_0] shadow-ink transition-colors',
            value === rate ? 'bg-red text-surface' : 'bg-paper text-ink hover:bg-gold',
          )}
        >
          {formatNumber(rate, { locale })}
        </button>
      ))}
    </div>
  )
}

export function PricingGuide({ ns }: { ns: string }) {
  const t = useTranslations(ns)
  return (
    <div className="mt-4 rounded-card border-[2.5px] border-dashed border-ink bg-paper px-5 py-4">
      <b className="mb-2 block font-display text-[18px] font-normal">{t('guideTitle')}</b>
      <ul>
        {(t.raw('guideItems') as string[]).map((_, index) => (
          <li
            key={index}
            className="relative mb-1.25 list-none ps-5 font-body text-[14.5px] font-medium leading-[1.9] text-soft before:absolute before:inset-s-0.5 before:top-2.75 before:size-2 before:rounded-full before:border-2 before:border-ink before:bg-gold"
          >
            {t.rich(`guideItems.${index}`, {
              b: (chunks: ReactNode) => <b className="font-extrabold text-ink">{chunks}</b>,
            })}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string
  htmlFor?: string
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('mb-5', className)}>
      <label htmlFor={htmlFor} className="mb-2.25 block font-body text-[15px] font-bold text-soft">
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-1.75 font-body text-[13.5px] font-semibold leading-[1.7] text-soft">
          {hint}
        </p>
      )}
    </div>
  )
}
