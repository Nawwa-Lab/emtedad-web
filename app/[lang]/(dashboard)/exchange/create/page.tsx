'use client'

import { Form } from '@/components/Form'
import { NotFoundDialog } from '@/components/NotFoundDialog'
import { StatusBadge } from '@/components/StatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import CirclesIcon from '@/icons/circles.svg'
import HandIcon from '@/icons/hand.svg'
import { formatNumber } from '@/lib/utils'
import { officeHref } from '@/lib/utils/context'
import { exchangesApi } from '@/services/exchanges/api'
import { khalliApi } from '@/services/khalli/api'
import { namlyaApi } from '@/services/namlya/api'
import type { NamlyaOffer } from '@/services/namlya/types'
import type { KhalliOfferDetail } from '@/services/khalli/types'
import { workspaceApi } from '@/services/workspace/api'
import { ApiError } from '@/services/http/error'
import { toast } from '@/components/ui/toast'
import { createNamliyaRequestSchema, type NamliyaRequestFormValues } from '@/types/schemas'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from 'cn'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFormContext } from 'react-hook-form'

const sheetClassName = 'mb-5.5 px-7.5 py-7 shadow-[6px_6px_0]'

type OfferData = {
  offer: NamlyaOffer | KhalliOfferDetail
  updatedAt: string
  backHref: string
  market: 'namlya' | 'khalli_khales'
}

type BalanceData = {
  balance: number
}

export default function CreateRequestPage() {
  const t = useTranslations('createRequestNamliya')
  const global = useTranslations('global')
  const locale = useLocale()
  const searchParams = useSearchParams()
  const offerId = searchParams.get('offerId')
  const market = (searchParams.get('market') ?? 'namlya') as 'namlya' | 'khalli_khales'
  const { user } = useUser()
  const clientRequestIdRef = useRef(crypto.randomUUID())

  const [offerData, setOfferData] = useState<OfferData | null>(null)
  const [balanceData, setBalanceData] = useState<BalanceData | null>(null)
  const [loading, setLoading] = useState(Boolean(offerId))
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [exchangeId, setExchangeId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!offerId) return

    let cancelled = false

    async function load() {
      try {
        const offerPromise =
          market === 'khalli_khales'
            ? khalliApi.offerDetail(offerId!).then((r) => r.data)
            : namlyaApi.detail(offerId!).then((r) => r.data)
        const [offerRes, balanceRes] = await Promise.allSettled([
          offerPromise,
          workspaceApi.getShahamhamBalance(),
        ])

        if (cancelled) return

        if (offerRes.status === 'fulfilled') {
          const offer = offerRes.value
          const backHref =
            market === 'khalli_khales'
              ? `/khalli-khales/offers/${offer.offerId}`
              : `/namliya/${offer.kind === 'material_resource' ? 'resource-offers' : 'service-offers'}/${offer.offerId}`
          setOfferData({
            offer,
            updatedAt:
              (offer as NamlyaOffer & { updatedAt?: string }).updatedAt ?? new Date().toISOString(),
            backHref,
            market,
          })
        }

        if (balanceRes.status === 'fulfilled') {
          setBalanceData({
            balance: balanceRes.value.data?.postedBalance ?? 0,
          })
        }
      } catch (err) {
        console.error('Error loading data:', err)
        setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [offerId, market])

  const n = useCallback(
    (value: number, useGrouping = false) => formatNumber(value, { locale, useGrouping }),
    [locale],
  )

  const schema = useMemo(
    () =>
      createNamliyaRequestSchema({
        durationRequired: t('validation.durationRequired'),
        alternativeDateOrder: t('validation.alternativeDateOrder'),
      }),
    [t],
  )

  const handleSubmit = useCallback(
    async (values: NamliyaRequestFormValues) => {
      if (!offerId || !offerData) return
      setSubmitting(true)
      setError(null)
      try {
        const res = await exchangesApi.create({
          offerId,
          expectedOfferUpdatedAt: offerData.updatedAt,
          clientRequestId: clientRequestIdRef.current,
          requestData: {
            notes: values.notes || null,
            duration: values.duration ? Number(values.duration) : null,
            durationUnit: (values.unit as 'hours' | 'days') ?? null,
            preferredDate: values.preferredDate || null,
            alternativeDate: values.alternativeDate || null,
          },
        })

        setExchangeId(res.data.exchangeId)
        setSent(true)
      } catch (err) {
        if (err instanceof ApiError && err.code === 'OFFER_CHANGED') {
          toast.add({ title: t('errors.offerChanged') })
        } else {
          setError(t('submitError'))
        }
      } finally {
        setSubmitting(false)
      }
    },
    [offerId, offerData, t],
  )

  if (!offerId) {
    return <NotFoundDialog />
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="size-8 animate-spin text-soft" />
      </div>
    )
  }

  const offer = offerData?.offer
  const value = offer?.shahamhamValue ?? 0
  const balance = balanceData?.balance ?? 0

  return (
    <>
      {offerData && (
        <Link
          href={offerData.backHref}
          className="inline-flex items-center gap-2.5 font-bold text-[15.5px] mb-4 text-ink font-body"
        >
          <span className="size-9.5 shrink-0 rounded-full border-[2.5px] border-ink bg-surface shadow-[3px_3px_0] shadow-ink grid place-items-center p-2.25 text-ink">
            <ChevronLeft className="w-full h-full rtl:rotate-180" />
          </span>
          <span className="hover:text-red">{t('backToService')}</span>
        </Link>
      )}

      <div className="grid grid-cols-1 min-[981px]:grid-cols-[1.5fr_1fr] gap-6 items-start">
        <div>
          <Card className={sheetClassName}>
            {sent ? (
              <div className="text-center">
                <Image src={HandIcon} alt="" className="mx-auto mb-4.5 w-23 -rotate-6" />
                <h2 className="font-display text-[27px] leading-[1.2] flex items-center justify-center">
                  {t('sentTitle')}
                </h2>
                <p className="font-medium font-body text-[16.5px] text-soft leading-[1.95] mt-2 mb-5.5 mx-auto max-w-150">
                  {t('sentDesc')}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    href={
                      exchangeId
                        ? `/exchange/${exchangeId}/conversation`
                        : officeHref('/maktab/messages', user)
                    }
                    className={cn(buttonVariants({ variant: 'primary' }))}
                  >
                    {t('openConversation')}
                  </Link>
                  <Link
                    href={
                      market === 'khalli_khales' ? '/khalli-khales/my-asks' : '/namliya/my-asks'
                    }
                    className={cn(buttonVariants({ variant: 'outline' }))}
                  >
                    {t('myRequests')}
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <h2 className="font-display text-[27px] leading-[1.2] flex items-center gap-3.25">
                  <Image
                    src={CirclesIcon}
                    alt=""
                    width={36}
                    height={36}
                    className="size-9 shrink-0"
                  />
                  {t('formTitle')}
                </h2>
                <p className="font-medium font-body text-[16.5px] text-soft leading-[1.95] mt-2 mb-5.5">
                  {t('formDesc')}
                </p>

                {error && (
                  <p className="mb-4 rounded-xl border-2 border-red bg-red/10 px-4 py-3 font-bold text-red text-sm">
                    {error}
                  </p>
                )}

                <Form<NamliyaRequestFormValues>
                  resolver={zodResolver(schema)}
                  defaultValues={{
                    unit: 'hours',
                    duration: '',
                    preferredDate: '',
                    alternativeDate: '',
                    notes: '',
                  }}
                  onSubmit={handleSubmit}
                >
                  <Form.Control<NamliyaRequestFormValues>
                    name="duration"
                    label={t('durationLabel')}
                    labelFor="request-duration"
                    className="mb-5"
                  >
                    {(field, fieldState) => (
                      <>
                        <DurationUnitPills
                          labels={{ hours: t('hours'), days: t('days') }}
                          ariaLabel={t('durationUnitAria')}
                        />
                        <div className="mt-3.5">
                          <Input
                            id="request-duration"
                            placeholder={t('durationPlaceholder')}
                            aria-invalid={fieldState.invalid}
                            {...field}
                            value={(field.value as string) ?? ''}
                          />
                        </div>
                      </>
                    )}
                  </Form.Control>

                  <div className="grid grid-cols-1 min-[621px]:grid-cols-2 gap-4">
                    <Form.Control<NamliyaRequestFormValues>
                      name="preferredDate"
                      label={t('preferredDate')}
                      labelFor="request-preferred-date"
                      className="mb-5"
                    >
                      {(field, fieldState) => (
                        <DatePicker
                          id="request-preferred-date"
                          placeholder={global('pickDate')}
                          aria-invalid={fieldState.invalid}
                          value={(field.value as string) ?? ''}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    </Form.Control>

                    <Form.Control<NamliyaRequestFormValues>
                      name="alternativeDate"
                      label={t('alternativeDate')}
                      labelFor="request-alternative-date"
                      className="mb-5"
                    >
                      {(field, fieldState) => (
                        <DatePicker
                          id="request-alternative-date"
                          placeholder={global('pickDate')}
                          aria-invalid={fieldState.invalid}
                          value={(field.value as string) ?? ''}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )}
                    </Form.Control>
                  </div>

                  <Form.Control<NamliyaRequestFormValues>
                    name="notes"
                    label={`${t('notes')} ${t('optional')}`}
                    labelFor="request-notes"
                    className="mb-5"
                  >
                    {(field, fieldState) => (
                      <Textarea
                        id="request-notes"
                        placeholder={t('notesPlaceholder')}
                        aria-invalid={fieldState.invalid}
                        {...field}
                        value={(field.value as string) ?? ''}
                      />
                    )}
                  </Form.Control>

                  <Button type="submit" className="w-full text-center" disabled={submitting}>
                    {submitting ? <Loader2 className="size-5 animate-spin mx-auto" /> : t('submit')}
                  </Button>
                </Form>
              </>
            )}
          </Card>
        </div>

        <aside>
          <Card className={sheetClassName}>
            <h2 className="font-display text-[22px]">{t('serviceTitle')}</h2>

            {offer?.provider && (
              <div className="mt-4 mb-3.5 flex flex-wrap items-center gap-3.25">
                <Link href={`/organization/${offer.provider.id}`} className="shrink-0">
                  <Avatar
                    size="lg"
                    shape="square"
                    className="size-13.5 rounded-[14px] shadow-[3px_3px_0]"
                  >
                    <AvatarFallback className="text-[24px] font-display text-blue">
                      {Array.from(offer.provider.name).at(0) ?? '·'}
                    </AvatarFallback>
                  </Avatar>
                </Link>
                <div className="min-w-0">
                  <b className="block font-display text-[21px] leading-normal font-normal">
                    <Link href={`/organization/${offer.provider.id}`} className="hover:text-blue">
                      {offer.provider.name}
                    </Link>
                  </b>
                  <span className="block font-semibold text-[14px] text-soft mt-2">
                    {t('organizationRole')}
                  </span>
                </div>
                {offer.rating?.badge && (
                  <StatusBadge rating={offer.rating.badge} shape="pill" className="ms-auto" />
                )}
              </div>
            )}

            <div className="font-display text-[22px] leading-[1.35] mt-3.5 mb-4">
              {offer?.title ?? '—'}
            </div>

            <InfoRow label={t('value')}>
              {n(value)} {global('currency')}
            </InfoRow>
            <InfoRow label={t('availability')}>
              {offer?.duration != null
                ? `${n(offer.duration)} ${offer.durationUnit ?? ''}`
                : locale === 'ar'
                  ? 'متاح أي مدة'
                  : 'Flexible'}
            </InfoRow>
            {'assignedWorker' in (offer ?? {}) && (offer as NamlyaOffer).assignedWorker && (
              <InfoRow label={t('executingMember')}>
                <Link
                  href={`/member/${(offer as NamlyaOffer).assignedWorker!.id}`}
                  className="hover:text-blue"
                >
                  {(offer as NamlyaOffer).assignedWorker!.name}
                </Link>
              </InfoRow>
            )}
          </Card>

          <Card className={sheetClassName}>
            <h2 className="font-display text-[22px]">{t('balanceTitle')}</h2>

            <div className="mt-3.5">
              <InfoRow label={t('balance')}>{n(balance, true)}</InfoRow>
              <InfoRow label={t('requestValue')}>{`−${n(value)}`}</InfoRow>
              <InfoRow label={t('vatLabel')}>{t('onExchangeValue')}</InfoRow>
              <InfoRow label={t('afterApproval')}>{n(balance - value, true)}</InfoRow>
            </div>

            <p className="font-medium font-body text-[14.5px] text-soft leading-[1.85] mt-3">
              {t('balanceNote')}
            </p>
          </Card>
        </aside>
      </div>
    </>
  )
}

function DurationUnitPills({
  labels,
  ariaLabel,
}: {
  labels: { hours: string; days: string }
  ariaLabel: string
}) {
  const { watch, setValue } = useFormContext<NamliyaRequestFormValues>()
  const unit = watch('unit')

  return (
    <ToggleGroup
      aria-label={ariaLabel}
      value={unit ? [unit] : []}
      onValueChange={(value) => value[0] && setValue('unit', value[0] as 'hours' | 'days')}
    >
      {(['hours', 'days'] as const).map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {labels[option]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-3 last:pb-0 border-b-[2.5px] border-dashed border-ink/25 last:border-b-0 font-bold text-[15.5px]">
      <span className="font-semibold text-soft">{label}</span>
      <span>{children}</span>
    </div>
  )
}
