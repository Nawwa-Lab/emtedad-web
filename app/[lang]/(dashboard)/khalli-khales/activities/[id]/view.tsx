'use client'

import { ProviderRequestCard } from '@/components/ProviderRequestCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { khalliApi, type ActivityDetailView } from '@/services/khalli'
import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function ActivityDetailPageView({ offer }: { offer: ActivityDetailView }) {
  const t = useTranslations('khalliKhalesActivity')
  const global = useTranslations('global')
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    if (loading) return
    setLoading(true)
    try {
      await khalliApi.register(offer.offerId)
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async () => {
    if (loading) return
    setLoading(true)
    try {
      await khalliApi.cancelRegistration(offer.offerId)
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        variant="link"
        onClick={() => router.back()}
        className="mb-4 inline-flex items-center gap-2.5 font-body text-[15.5px] font-bold text-ink no-underline hover:no-underline"
      >
        <span className="grid size-9.5 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-surface p-2.25 text-ink shadow-[3px_3px_0] shadow-ink">
          <ChevronLeft className="h-full w-full rtl:rotate-180" />
        </span>
        <span className="hover:text-red">{t('back')}</span>
      </Button>

      <div className="grid grid-cols-1 items-start gap-6 min-[981px]:grid-cols-[1.6fr_1fr]">
        <Card className="p-5 shadow-[6px_6px_0] sm:px-7.5 sm:py-7">
          <div className="mb-3.5 flex flex-wrap items-center gap-3.25">
            <span className="font-body text-[18px] font-normal text-ink">{offer.category}</span>
            <Badge
              color="surface"
              effect="flat"
              className="border-dashed px-3.5 py-1.25 text-[13.5px] font-extrabold text-soft"
            >
              {t('sourceTag')}
            </Badge>
            {offer.seatsLeft != null && (
              <Badge
                color="red"
                effect="flat"
                className="px-3.5 py-1.25 text-[13.5px] font-extrabold"
              >
                {t('seatsLeft', { count: offer.seatsLeft })}
              </Badge>
            )}
          </div>

          <h1 className="font-display text-[clamp(30px,4.2vw,44px)]/[1.2] font-normal">
            {offer.title}
          </h1>
          <p className="mt-3 font-body text-[17.5px] font-medium leading-loose text-soft">
            {offer.description}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3.5 min-[621px]:grid-cols-3">
            {offer.facts.map((fact) => (
              <Card
                key={fact.key}
                effect="flat"
                className={cn(
                  'rounded-card border-[2.5px] border-ink px-4.5 py-4',
                  fact.variant === 'hi' && 'bg-gold',
                  fact.variant === 'warn' && 'bg-red text-surface',
                  fact.variant === 'default' && 'bg-paper',
                )}
              >
                <span
                  className={cn(
                    'block font-body text-[13px] font-bold',
                    fact.variant === 'warn' ? 'text-surface/85' : 'text-soft',
                  )}
                >
                  {fact.label}
                </span>
                <span className="mt-1.25 block font-display text-[22px] leading-[1.3]">
                  {fact.value}
                </span>
              </Card>
            ))}
          </div>

          {offer.tags.length > 0 && (
            <div className="mt-6.5">
              <h2 className="mb-2.5 font-display text-[24px] text-red">{t('program')}</h2>
              <ul>
                {offer.tags.map((tag) => (
                  <li
                    key={tag}
                    className="relative mb-1.75 list-none ps-6 font-body text-[16.5px] font-medium leading-loose text-soft before:absolute before:inset-s-0.5 before:top-3.25 before:size-2.5 before:rounded-full before:border-[2.5px] before:border-ink before:bg-gold"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {offer.formula && (
            <div className="mt-4 rounded-card border-[2.5px] border-dashed border-ink bg-paper px-4.5 py-3.75 font-body text-[15px] font-semibold leading-[1.9] text-soft">
              <b className="mb-1 block font-display text-[17px] font-normal text-ink">
                {t('formulaTitle')}
              </b>
              {offer.formula.seats != null
                ? t('seatFormula', {
                    hours: offer.formula.hours,
                    rate: offer.formula.rate,
                    seats: offer.formula.seats,
                    total: offer.formula.total,
                  })
                : t('serviceFormula', {
                    hours: offer.formula.hours,
                    rate: offer.formula.rate,
                    total: offer.formula.total,
                  })}
            </div>
          )}
        </Card>

        <aside>
          <Card className="mb-5.5 bg-red px-6.5 py-6 text-center text-surface shadow-[6px_6px_0]">
            <span className="block font-body text-[15px] font-bold text-surface/85">
              {t('priceLabel')}
            </span>
            <span className="mt-1 block font-display text-[58px] leading-[1.05] font-features-['tnum']">
              {offer.price}
              <small className="ms-1.5 text-[20px] text-gold">{global('currency')}</small>
            </span>
            <span className="mt-1.5 block font-body text-[12.5px] font-semibold text-surface/85">
              {t('vatNote')}
            </span>
          </Card>

          <ProviderRequestCard
            className="mb-5.5 px-7.5 pt-7 pb-7 shadow-[6px_6px_0]"
            provider={{
              name: offer.providerName,
              initial: offer.providerInitial,
              profileHref: offer.providerProfileHref,
              profileLabel: t('profileLink'),
            }}
            satisfaction={{
              title: t('ratingTitle'),
              subtitle: t('ratingSubtitle', { count: '—' }),
              badge: (offer.providerBadge as 'elite' | 'pro' | 'basic') ?? 'basic',
              badgeClassName: 'text-ink!',
            }}
            request={
              offer.canCancel
                ? {
                    label: t('cancelRegistration'),
                    onClick: handleCancel,
                    loading,
                    variant: 'ghost',
                  }
                : offer.canRegister
                  ? { label: t('register'), onClick: handleRegister, loading }
                  : undefined
            }
            save={{
              label: t('save'),
              savedLabel: t('saved'),
              showIcon: false,
              className: 'min-w-30 sm:min-w-30 px-5 text-[16px] sm:text-[16px]',
              initialSaved: offer.saved,
              offerId: offer.offerId,
            }}
            actionsClassName="mt-0.5 border-t-0 pt-0"
          />
        </aside>
      </div>
    </>
  )
}
