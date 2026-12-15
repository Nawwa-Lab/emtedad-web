'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Link } from '@/i18n/navigation'
import { useRouter } from '@/i18n/navigation'
import HandIcon from '@/icons/hand.svg'
import PlantIcon from '@/icons/plant.svg'
import { formatNumber } from '@/lib/utils'
import { khalliApi, type ActivityDetailView } from '@/services/khalli'
import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'

type Preview = {
  price: number
  registrationClosed: boolean
  canRegister: boolean
  canCancel: boolean
  allocations: { month: string; amount: number }[]
  covered: boolean
  spendable: string | null
  canFund: boolean
}

const ghostStyles =
  'inline-flex items-center justify-center rounded-full border-[2.5px] border-ink bg-surface px-6 py-3.5 font-body text-[16px] font-bold text-ink hover:bg-gold'
const primaryLinkStyles =
  'inline-flex items-center justify-center rounded-full border-[2.5px] border-ink bg-red px-7 py-3.5 font-body text-[17px] font-extrabold text-surface shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow] duration-100 hover:translate-[1px_1px] hover:shadow-[2px_2px_0]'
const boldChunks = (chunks: React.ReactNode) => <b className="font-extrabold text-ink">{chunks}</b>

export function RegistrationConfirmationView({
  activityId,
  offer,
  preview,
  currency,
}: {
  activityId: string
  offer: ActivityDetailView
  preview: Preview
  currency: string
}) {
  const t = useTranslations('khalliKhalesRegistration')
  const locale = useLocale()
  const router = useRouter()
  const [confirmed, setConfirmed] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const n = (value: number | string) => formatNumber(value, { locale })
  const spendable = Number(preview.spendable ?? 0)
  const remaining = spendable - preview.price

  const confirmRegistration = async () => {
    setSubmitting(true)
    try {
      await khalliApi.register(activityId)
      setConfirmed(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-190">
      <Link
        href={`/khalli-khales/activities/${activityId}`}
        className="mb-4 inline-flex items-center gap-2.5 font-body text-[15.5px] font-bold text-ink"
      >
        <span className="grid size-9.5 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-surface p-2.25 text-ink shadow-[3px_3px_0] shadow-ink">
          <ChevronLeft className="h-full w-full rtl:rotate-180" />
        </span>
        <span className="hover:text-red">{t('back')}</span>
      </Link>

      {confirmed ? (
        <div className="text-center">
          <Card className="px-7.5 py-9 shadow-[8px_8px_0]">
            <span className="mx-auto mb-4.5 block w-24">
              <Image src={HandIcon} alt="" className="h-auto w-full" />
            </span>
            <h1 className="font-display text-[34px] font-normal leading-[1.3]">{t('doneTitle')}</h1>
            <p className="mt-2.5 font-body text-[16.5px] font-medium leading-[1.95] text-soft">
              {t.rich('doneBodySimple', {
                title: offer.title,
                price: n(preview.price),
                currency,
                b: boldChunks,
              })}
            </p>
            <div className="mt-4.5 flex flex-wrap justify-center gap-3">
              <Link href="/khalli-khales/browse" className={primaryLinkStyles}>
                {t('backToBrowse')}
              </Link>
              <Link href={`/khalli-khales/activities/${activityId}`} className={ghostStyles}>
                {t('backToActivity')}
              </Link>
            </div>
          </Card>
        </div>
      ) : (
        <>
          <div className="mb-2">
            <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1] font-normal">
              {t('title')}
            </h1>
          </div>

          <Card className="mb-5.5 flex flex-wrap items-start gap-4 px-6 py-5.5 shadow-[6px_6px_0]">
            <span className="grid size-14.5 shrink-0 place-items-center rounded-[15px] border-[2.5px] border-ink bg-gold font-display text-[25px] shadow-[3px_3px_0] shadow-ink">
              {offer.providerInitial}
            </span>
            <span className="min-w-50 flex-1">
              <b className="block font-display text-[25px] font-normal leading-tight">
                {offer.title}
              </b>
              <span className="mt-1 block font-body text-[14.5px] font-semibold text-soft">
                {offer.providerName}
              </span>
            </span>
            <span className="font-display text-[34px] font-features-['tnum']">
              {n(preview.price)}
              <small className="ms-1.25 text-[15px] text-red">{currency}</small>
            </span>
          </Card>

          {preview.allocations.length > 0 && (
            <Card className="mb-5.5 px-7 py-6.5 shadow-[6px_6px_0]">
              <h2 className="mb-1.5 flex items-center gap-3 font-display text-[25px] font-normal">
                <span className="block size-8 shrink-0">
                  <Image src={PlantIcon} alt="" className="size-full" />
                </span>
                {t('breakdownTitle')}
              </h2>
              <p className="mb-4.5 font-body text-[15.5px] font-medium leading-[1.9] text-soft">
                {t('breakdownSubtitle', { price: n(preview.price), currency })}
              </p>

              {preview.allocations.map((alloc) => (
                <div
                  key={alloc.month}
                  className="flex flex-wrap items-center gap-3.5 border-b-[2.5px] border-dashed border-ink/25 py-3.5 last:border-b-0"
                >
                  <span className="w-30 shrink-0 font-display text-[20px]">{alloc.month}</span>
                  <span className="min-w-30 flex-1" />
                  <span className="w-30 shrink-0 text-left font-body text-[15px] font-bold text-soft">
                    <b className="font-display text-[20px] font-normal text-ink">
                      {n(alloc.amount)}
                    </b>{' '}
                    {currency}
                  </span>
                </div>
              ))}

              <div className="mt-4.5 flex flex-wrap items-center gap-3.5 rounded-card border-[2.5px] border-ink bg-paper px-5 py-4">
                <span className="min-w-37.5 flex-1 font-display text-[20px]">
                  {t('totalLabel')}
                </span>
                <span className="font-display text-[32px] font-features-['tnum']">
                  {n(preview.price)}
                  <small className="ms-1.25 text-[15px] text-red">{currency}</small>
                </span>
              </div>
            </Card>
          )}

          {preview.spendable != null && (
            <Card className="mb-5.5 flex items-start gap-4 px-6 py-5.5 shadow-[6px_6px_0]">
              <span className="block h-12.5 w-11.5 shrink-0">
                <Image src={HandIcon} alt="" className="h-full w-auto" />
              </span>
              <span>
                <b className="block font-display text-[23px] font-normal leading-[1.3]">
                  {preview.canFund ? t('okTitle') : t('alertTitle')}
                </b>
                <p className="mt-1.5 font-body text-[15.5px] font-medium leading-[1.9] text-soft">
                  {preview.canFund
                    ? t.rich('okBody', {
                        price: n(preview.price),
                        currency,
                        total: n(spendable),
                        remaining: n(remaining),
                        b: boldChunks,
                      })
                    : t.rich('alertBodyInsufficient', {
                        price: n(preview.price),
                        currency,
                        total: n(spendable),
                        b: boldChunks,
                      })}
                </p>
              </span>
            </Card>
          )}

          {preview.spendable != null && (
            <Card className="mb-5.5 px-7 py-6.5 shadow-[6px_6px_0]">
              <div className="flex flex-wrap items-center gap-3.5 border-b-[2.5px] border-dashed border-ink/25 py-3.75">
                <span className="min-w-42.5 flex-1 font-body text-[16px] font-bold text-soft">
                  {t('ledgerCurrent')}
                </span>
                <span className="font-display text-[26px] font-features-['tnum']">
                  {n(spendable)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3.5 border-b-[2.5px] border-dashed border-ink/25 py-3.75">
                <span className="min-w-42.5 flex-1 font-body text-[16px] font-bold text-soft">
                  {t('ledgerPrice')}
                </span>
                <span className="font-display text-[26px] font-features-['tnum'] text-red">
                  −{n(preview.price)}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3.5 rounded-card border-[2.5px] border-ink bg-paper px-5 py-4">
                <span className="min-w-42.5 flex-1 font-display text-[20px] text-ink">
                  {t('ledgerTotal')}
                </span>
                <span
                  className={cn(
                    "font-display text-[32px] font-features-['tnum']",
                    remaining < 0 && 'text-red',
                  )}
                >
                  {n(remaining)}
                </span>
              </div>

              {spendable > 0 && (
                <Progress
                  value={Math.max(0, Math.min(100, (remaining / spendable) * 100))}
                  className="mt-4.5 h-4.5 **:data-[slot=progress-track]:bg-paper"
                />
              )}
            </Card>
          )}

          <div className="mt-2 flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={confirmRegistration}
              loading={submitting}
              disabled={!preview.canRegister || !preview.canFund || preview.registrationClosed}
              className="h-auto px-7 py-3.5 text-[17px]"
            >
              {t('confirm')}
            </Button>
            <Link href={`/khalli-khales/activities/${activityId}`} className={ghostStyles}>
              {t('cancel')}
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
