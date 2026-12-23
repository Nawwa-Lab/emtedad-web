'use client'

import { CommunityRouteGuard } from '@/components/CommunityRouteGuard'
import { Form } from '@/components/Form'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  RadioGroup,
  RadioGroupItem,
  RadioGroupItemDescription,
  RadioGroupItemTitle,
} from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { TimeRangePicker } from '@/components/ui/time-range-picker'
import { useUser } from '@/contexts/UserContext'
import { useRouter } from '@/i18n/navigation'
import BalanceIcon from '@/icons/balance.svg'
import CirclesIcon from '@/icons/circles.svg'
import HandIcon from '@/icons/hand.svg'
import KeyIcon from '@/icons/key.svg'
import PlantIcon from '@/icons/plant.svg'
import { formatNumber } from '@/lib/utils'
import { khalliApi, type CreateKhalliOfferInput } from '@/services/khalli'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from 'cn'
import { Check } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { z } from 'zod'
import { BackLink, PageHead } from '../../components'
import {
  durationUnits,
  monthlyCap,
  offerTypes,
  type DurationUnit,
  type OfferType,
} from '../../data'
import { digitsOnly, inputClassName, PricingGuide, RateButtons, SectionTitle } from '../_shared'

// ── Page entry ──────────────────────────────────────────────────────

export default function CreateOfferPage() {
  const { user } = useUser()
  const isCommunity = user?.role === 'community_member' || user?.activeContext === 'community'

  return isCommunity ? <CommunityCreateOffer /> : <OrgCreateOffer />
}

// ── Community form (posts/create merged) ────────────────────────────

function communitySchema(t: (key: string) => string) {
  return z
    .object({
      audience: z.enum(['org', 'mem']),
      availability: z.enum(['open', 'fixed']),
      title: z.string().min(1, t('validation.titleRequired')),
      description: z.string().min(1, t('validation.descriptionRequired')),
      category: z.string().min(1, t('validation.categoryRequired')),
      amount: z.string(),
      unit: z.enum(['hours', 'days', 'sessions']),
      from: z.string(),
      to: z.string(),
      pricing: z.enum(['paid', 'free']),
      serviceHours: z.string(),
      serviceRate: z.number(),
    })
    .superRefine((data, ctx) => {
      if (data.availability === 'fixed') {
        if (!data.from)
          ctx.addIssue({ code: 'custom', path: ['from'], message: t('validation.fromRequired') })
        if (!data.to)
          ctx.addIssue({ code: 'custom', path: ['to'], message: t('validation.toRequired') })
        if (data.from && data.to && data.from >= data.to)
          ctx.addIssue({ code: 'custom', path: ['to'], message: t('validation.toAfterFrom') })
      }
    })
}

type CommunityFormValues = z.infer<ReturnType<typeof communitySchema>>

const communityDefaults: CommunityFormValues = {
  audience: 'org',
  availability: 'open',
  title: '',
  description: '',
  category: '',
  amount: '',
  unit: 'hours',
  from: '',
  to: '',
  pricing: 'paid',
  serviceHours: '4',
  serviceRate: 5,
}

function CommunityCreateOffer() {
  const t = useTranslations('khalliKhalesPostCreate')
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)

  const publish = async (values: CommunityFormValues) => {
    setSubmitting(true)
    try {
      const serviceValue = (Number(values.serviceHours) || 0) * values.serviceRate
      const payload: CreateKhalliOfferInput = {
        title: values.title,
        description: values.description || undefined,
        category: 'human_service',
        audience: values.audience === 'org' ? 'org' : 'member',
        pricingMode: values.pricing,
        tags: values.category ? [values.category] : undefined,
        ...(values.pricing === 'paid' && {
          hours: Number(values.serviceHours) || undefined,
          hourlyRate: values.serviceRate,
          shahamhamValue: serviceValue,
        }),
        ...(values.availability === 'fixed' && {
          durationMode: 'fixed',
          duration: Number(values.amount) || undefined,
          durationUnit: values.unit,
          startsAt: values.from || undefined,
          endsAt: values.to || undefined,
        }),
        ...(values.availability === 'open' && { durationMode: 'open' }),
      }
      await khalliApi.createOffer(payload)
      router.push('/khalli-khales/my-offers')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <CommunityRouteGuard>
      <>
        <BackLink href="/khalli-khales/browse" label={t('back')} />
        <PageHead title={t('pageTitle')} subtitle={t('pageDesc')} />

        <Form<CommunityFormValues>
          resolver={zodResolver(communitySchema(t))}
          defaultValues={communityDefaults}
          onSubmit={publish}
        >
          <CommunityForm submitting={submitting} />
        </Form>
      </>
    </CommunityRouteGuard>
  )
}

function CommunityForm({ submitting }: { submitting: boolean }) {
  const t = useTranslations('khalliKhalesPostCreate')
  const global = useTranslations('global')
  const locale = useLocale()
  const { control, watch } = useFormContext<CommunityFormValues>()

  const audience = watch('audience')
  const availability = watch('availability')
  const pricing = watch('pricing')
  const serviceHours = watch('serviceHours')
  const serviceRate = watch('serviceRate')

  const audienceOrg = audience === 'org'
  const fmt = (value: number | string) => formatNumber(value, { locale })
  const currency = global('currency')
  const serviceValue = (Number(serviceHours) || 0) * serviceRate

  return (
    <div className="grid grid-cols-1 items-start gap-6 min-[981px]:grid-cols-[1.5fr_1fr]">
      <div>
        {/* audience */}
        <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
          <SectionTitle icon={CirclesIcon}>{t('audienceTitle')}</SectionTitle>
          <p className="mt-2 mb-5.5 font-body text-[16.5px] font-medium leading-[1.95] text-soft">
            {t('audienceSub')}
          </p>
          <Controller
            control={control}
            name="audience"
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onValueChange={(value) => field.onChange(value)}
                aria-label={t('audienceAria')}
                className="grid-cols-2 gap-3"
              >
                {(
                  [
                    { id: 'org', title: t('audOrgTitle'), desc: t('audOrgDesc') },
                    { id: 'mem', title: t('audMemTitle'), desc: t('audMemDesc') },
                  ] as const
                ).map((option) => (
                  <RadioGroupItem
                    key={option.id}
                    value={option.id}
                    className="min-h-0 rounded-card px-3.5 py-4 [&_[data-slot=radio-group-indicator]]:hidden hover:translate-x-0 hover:translate-y-0 hover:rotate-0 hover:shadow-[7px_7px_0]"
                  >
                    <RadioGroupItemTitle className="text-[20px]/[1.3]">
                      {option.title}
                    </RadioGroupItemTitle>
                    <RadioGroupItemDescription className="mt-1 max-w-none text-[13.5px]/[1.7]">
                      {option.desc}
                    </RadioGroupItemDescription>
                  </RadioGroupItem>
                ))}
              </RadioGroup>
            )}
          />
        </Card>

        {/* details */}
        <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
          <SectionTitle icon={HandIcon}>{t('detailsTitle')}</SectionTitle>
          <div>
            <Form.Control name="title" label={t('titleLabel')} labelFor="service-title">
              {(field) => (
                <Input
                  id="service-title"
                  placeholder={t('titlePlaceholder')}
                  className={inputClassName}
                  {...field}
                />
              )}
            </Form.Control>

            <Form.Control name="description" label={t('descLabel')} labelFor="service-description">
              {(field) => (
                <>
                  <Textarea
                    id="service-description"
                    placeholder={t('descPlaceholder')}
                    className={cn(inputClassName, 'min-h-35 resize-y')}
                    {...field}
                  />
                  <p className="mt-1.75 block font-body text-[13.5px] font-semibold leading-[1.7] text-soft">
                    {t('descHint')}
                  </p>
                </>
              )}
            </Form.Control>

            <Form.Control name="category" label={t('categoryLabel')} labelFor="service-category">
              {(field) => (
                <>
                  <Input
                    id="service-category"
                    maxLength={14}
                    placeholder={t('categoryPlaceholder')}
                    className={inputClassName}
                    {...field}
                  />
                  <p className="mt-1.75 block font-body text-[13.5px] font-semibold leading-[1.7] text-soft">
                    {t('categoryHint')}
                  </p>
                </>
              )}
            </Form.Control>

            <Form.Control name="availability" label={t('availLabel')} className="mb-5">
              {(field) => (
                <>
                  <div
                    className="flex flex-wrap items-center gap-6.5"
                    role="radiogroup"
                    aria-label={t('availLabel')}
                  >
                    {(['open', 'fixed'] as const).map((option) => {
                      const selected = field.value === option
                      return (
                        <label
                          key={option}
                          className="inline-flex cursor-pointer items-center gap-3 font-body text-[16px] font-bold leading-[1.4]"
                        >
                          <input
                            type="radio"
                            name={field.name}
                            checked={selected}
                            onChange={() => field.onChange(option)}
                            onBlur={field.onBlur}
                            className="sr-only"
                          />
                          <span
                            className={cn(
                              'grid size-6.5 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink shadow-[2px_2px_0] shadow-ink transition-colors',
                              selected ? 'bg-gold' : 'bg-surface',
                            )}
                          >
                            {selected && <Check className="size-3.5" strokeWidth={3} />}
                          </span>
                          {option === 'open' ? t('availAnytime') : t('availFixed')}
                        </label>
                      )
                    })}
                  </div>

                  {availability === 'fixed' && (
                    <div className="mt-3.5 grid grid-cols-1 gap-3.5 min-[621px]:grid-cols-2">
                      <div>
                        <Form.Control
                          name="amount"
                          label={t('amountLabel')}
                          labelFor="service-amount"
                          className="mb-0"
                        >
                          {(amountField) => (
                            <>
                              <Input
                                id="service-amount"
                                inputMode="numeric"
                                placeholder={t('amountPlaceholder')}
                                className={inputClassName}
                                {...amountField}
                                onChange={(event) =>
                                  amountField.onChange(digitsOnly(event.target.value))
                                }
                              />
                              <Controller
                                control={control}
                                name="unit"
                                render={({ field: unitField }) => (
                                  <div
                                    className="mt-2 flex flex-wrap gap-2"
                                    role="radiogroup"
                                    aria-label={t('unitAria')}
                                  >
                                    {durationUnits.map((option: DurationUnit) => {
                                      const selected = unitField.value === option
                                      return (
                                        <button
                                          key={option}
                                          type="button"
                                          role="radio"
                                          aria-checked={selected}
                                          onClick={() => unitField.onChange(option)}
                                          className={cn(
                                            'cursor-pointer rounded-full border-[2.5px] border-ink px-4.5 py-2 font-body text-[14.5px] font-extrabold transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue',
                                            selected
                                              ? 'bg-ink text-surface'
                                              : 'bg-paper text-ink hover:bg-gold',
                                          )}
                                        >
                                          {option === 'hours'
                                            ? t('unitHours')
                                            : option === 'days'
                                              ? t('unitDays')
                                              : t('unitSessions')}
                                        </button>
                                      )
                                    })}
                                  </div>
                                )}
                              />
                            </>
                          )}
                        </Form.Control>
                      </div>
                      <div>
                        <Form.Control
                          name="from"
                          label={t('fromLabel')}
                          labelFor="service-from"
                          className="mb-0"
                        >
                          {(fromField) => (
                            <DatePicker
                              id="service-from"
                              placeholder={global('pickDate')}
                              value={(fromField.value as string) ?? ''}
                              onChange={fromField.onChange}
                              onBlur={fromField.onBlur}
                            />
                          )}
                        </Form.Control>
                        <Form.Control
                          name="to"
                          label={t('toLabel')}
                          labelFor="service-to"
                          className="mb-0 mt-3"
                        >
                          {(toField) => (
                            <DatePicker
                              id="service-to"
                              placeholder={global('pickDate')}
                              value={(toField.value as string) ?? ''}
                              onChange={toField.onChange}
                              onBlur={toField.onBlur}
                            />
                          )}
                        </Form.Control>
                      </div>
                    </div>
                  )}
                </>
              )}
            </Form.Control>
          </div>
        </Card>

        {/* pricing */}
        <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
          <SectionTitle icon={BalanceIcon}>{t('pricingTitle')}</SectionTitle>

          <Controller
            control={control}
            name="pricing"
            render={({ field }) => (
              <>
                <div
                  className="mt-5.5 mb-3.5 flex flex-wrap gap-2.25"
                  role="radiogroup"
                  aria-label={t('pricingTitle')}
                >
                  {(['paid', 'free'] as const).map((option) => {
                    const selected = field.value === option
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => field.onChange(option)}
                        className={cn(
                          'rounded-full border-[2.5px] border-ink px-4.5 py-2 font-body text-[14.5px] font-extrabold transition-colors',
                          selected ? 'bg-ink text-surface' : 'bg-paper text-ink hover:bg-gold',
                        )}
                      >
                        {t(option === 'paid' ? 'paid' : 'free')}
                      </button>
                    )
                  })}
                </div>

                {field.value === 'paid' && (
                  <div>
                    <div className="grid grid-cols-1 gap-3.5 min-[621px]:grid-cols-2">
                      <Form.Control
                        name="serviceHours"
                        label={t('hoursLabel')}
                        labelFor="service-hours"
                        className="mb-0"
                      >
                        {(hoursField) => (
                          <Input
                            id="service-hours"
                            inputMode="numeric"
                            placeholder={t('amountPlaceholder')}
                            className={inputClassName}
                            {...hoursField}
                            value={hoursField.value ? fmt(hoursField.value) : ''}
                            onChange={(event) =>
                              hoursField.onChange(digitsOnly(event.target.value))
                            }
                          />
                        )}
                      </Form.Control>
                      <Form.Control name="serviceRate" label={t('rateLabel')} className="mb-0">
                        {(rateField) => (
                          <RateButtons
                            value={rateField.value}
                            onChange={rateField.onChange}
                            label={t('rateAria')}
                          />
                        )}
                      </Form.Control>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-4 rounded-card border-3 border-ink bg-gold px-5.5 py-4.5 shadow-[4px_4px_0] shadow-ink">
                      <span className="min-w-40 flex-1 font-display text-[19px]">
                        {t('calcLabel')}
                        <span className="mt-0.75 block font-body text-[14px] font-semibold text-soft">
                          {t('calcFormula', {
                            count: fmt(serviceHours || 0),
                            rate: fmt(serviceRate),
                          })}
                        </span>
                      </span>
                      <span>
                        <span className="block font-display text-[44px] leading-none">
                          {fmt(serviceValue)}
                          <small className="ms-1.5 text-[18px]">{currency}</small>
                        </span>
                        <span className="mt-1 block font-body text-[12.5px] font-semibold text-soft">
                          {t('vatNote')}
                        </span>
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          />

          <PricingGuide ns="khalliKhalesPostCreate" />

          <Button
            type="submit"
            loading={submitting}
            className="mt-4.5 h-auto w-full px-6.5 py-2.75 text-center text-[16px]"
          >
            {t('publish')}
          </Button>
        </Card>
      </div>

      <aside>
        <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
          <h2 className="font-display text-[22px] leading-[1.2]">{t('summary.title')}</h2>
          <div className="mt-3.5">
            <div className="flex justify-between gap-3 border-b-[2.5px] border-dashed border-ink/26 py-3 font-body text-[15.5px] font-bold">
              <span className="font-semibold text-soft">{t('summary.audienceLabel')}</span>
              <span>{audienceOrg ? t('summary.audienceOrg') : t('summary.audienceMem')}</span>
            </div>
            <div className="flex justify-between gap-3 border-b-[2.5px] border-dashed border-ink/26 py-3 font-body text-[15.5px] font-bold">
              <span className="font-semibold text-soft">{t('summary.requestLabel')}</span>
              <span>{audienceOrg ? t('summary.requestOrg') : t('summary.requestMem')}</span>
            </div>
            <div className="flex justify-between gap-3 py-3 font-body text-[15.5px] font-bold">
              <span className="font-semibold text-soft">{t('summary.valueLabel')}</span>
              <span>{pricing === 'free' ? t('free') : `${fmt(serviceValue)} ${currency}`}</span>
            </div>
          </div>
        </Card>

        <Card
          effect="3d"
          className="mt-5.5 flex items-center gap-4 bg-gold px-6! pt-5! pb-5! shadow-[6px_6px_0]"
        >
          <span className="flex h-11.5 w-10.5 shrink-0 items-center justify-center">
            <Image
              src={PlantIcon}
              alt=""
              width={42}
              height={42}
              className="max-h-full max-w-full"
            />
          </span>
          <p className="min-w-50 flex-1 font-body text-[16px] font-semibold leading-[1.9]">
            <b className="font-display text-[18px] font-normal">{t('note.title')}</b>{' '}
            {t('note.body')}
          </p>
        </Card>
      </aside>
    </div>
  )
}

// ── Organization form (offers/create) ───────────────────────────────

const ACT_TYPES = new Set(['workshop', 'course', 'program', 'event'])

function orgSchema(t: (key: string) => string) {
  return z
    .object({
      typeId: z.enum(['workshop', 'course', 'program', 'event', 'service', 'resource']),
      availability: z.enum(['fixed', 'open']),
      pricing: z.enum(['paid', 'free']),
      title: z.string().min(1, t('validation.titleRequired')),
      description: z.string().min(1, t('validation.descriptionRequired')),
      category: z.string().min(1, t('validation.categoryRequired')),
      activityHours: z.string(),
      activityRate: z.number(),
      seats: z.string(),
      serviceHours: z.string(),
      serviceRate: z.number(),
      resourceValue: z.string(),
      from: z.string(),
      to: z.string(),
      scheduleFrom: z.string(),
      scheduleTo: z.string(),
      deadline: z.string(),
    })
    .superRefine((data, ctx) => {
      if (data.availability === 'fixed') {
        if (!data.from)
          ctx.addIssue({ code: 'custom', path: ['from'], message: t('validation.fromRequired') })
        if (!data.to)
          ctx.addIssue({ code: 'custom', path: ['to'], message: t('validation.toRequired') })
        if (data.from && data.to && data.from >= data.to)
          ctx.addIssue({ code: 'custom', path: ['to'], message: t('validation.toAfterFrom') })
        if (ACT_TYPES.has(data.typeId)) {
          if (!data.scheduleFrom)
            ctx.addIssue({
              code: 'custom',
              path: ['scheduleFrom'],
              message: t('validation.scheduleRequired'),
            })
          if (!data.deadline)
            ctx.addIssue({
              code: 'custom',
              path: ['deadline'],
              message: t('validation.deadlineRequired'),
            })
        }
      }
    })
}

type OrgFormValues = z.infer<ReturnType<typeof orgSchema>>

const orgDefaults: OrgFormValues = {
  typeId: 'workshop',
  availability: 'fixed',
  pricing: 'paid',
  title: '',
  description: '',
  category: '',
  activityHours: '12',
  activityRate: 5,
  seats: '12',
  serviceHours: '4',
  serviceRate: 5,
  resourceValue: '',
  from: '',
  to: '',
  scheduleFrom: '',
  scheduleTo: '',
  deadline: '',
}

function OrgCreateOffer() {
  const t = useTranslations('khalliKhalesOfferCreate')
  const router = useRouter()
  const { user } = useUser()
  const [submitting, setSubmitting] = useState(false)

  const publish = async (values: OrgFormValues) => {
    setSubmitting(true)
    try {
      const selectedType =
        offerTypes.find((type: OfferType) => type.id === values.typeId) ?? offerTypes[0]
      const kind = selectedType.kind

      const hours = Number(values.activityHours) || 0
      const seatsCount = Number(values.seats) || 1
      const seatPrice = Math.round((hours * values.activityRate) / Math.max(seatsCount, 1))
      const svcValue = (Number(values.serviceHours) || 0) * values.serviceRate
      const resourceAmount = Number(values.resourceValue) || 0

      const activitySubtype =
        kind === 'act' ? (values.typeId as 'workshop' | 'course' | 'program' | 'event') : undefined
      const base: CreateKhalliOfferInput = {
        title: values.title.trim(),
        description: values.description.trim() || undefined,
        category:
          kind === 'act' ? 'activity' : kind === 'svc' ? 'human_service' : 'material_resource',
        audience: 'public',
        pricingMode: values.pricing,
        tags: values.category.trim() ? [values.category.trim()] : undefined,
        durationMode: values.availability,
        activitySubtype,
        ...(values.availability === 'fixed' && {
          startsAt: values.from || undefined,
          endsAt: values.to || undefined,
          ...(kind === 'act' && {
            scheduleText:
              values.scheduleFrom && values.scheduleTo
                ? `${values.scheduleFrom} — ${values.scheduleTo}`
                : undefined,
            registrationDeadline: values.deadline || undefined,
          }),
        }),
      }

      if (values.pricing === 'paid') {
        if (kind === 'act') {
          base.instructorHours = hours
          base.hourlyRate = values.activityRate
          base.capacity = seatsCount
          base.shahamhamValue = seatPrice
        } else if (kind === 'svc') {
          base.hours = Number(values.serviceHours) || 0
          base.hourlyRate = values.serviceRate
          base.shahamhamValue = svcValue
        } else {
          base.shahamhamValue = resourceAmount
        }
      }

      await khalliApi.createOffer(base)
      router.push('/khalli-khales/my-offers')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <BackLink href="/khalli-khales/browse" label={t('back')} />
      <PageHead
        title={t('pageTitle')}
        subtitle={t('pageDesc', { org: user?.org?.legalName ?? '' })}
      />

      <Form<OrgFormValues>
        resolver={zodResolver(orgSchema(t))}
        defaultValues={orgDefaults}
        onSubmit={publish}
      >
        <OrgForm submitting={submitting} />
      </Form>
    </>
  )
}

function OrgForm({ submitting }: { submitting: boolean }) {
  const t = useTranslations('khalliKhalesOfferCreate')
  const global = useTranslations('global')
  const locale = useLocale()
  const { control, watch } = useFormContext<OrgFormValues>()

  const typeId = watch('typeId')
  const availability = watch('availability')
  const pricing = watch('pricing')
  const activityHours = watch('activityHours')
  const activityRate = watch('activityRate')
  const seats = watch('seats')
  const serviceHours = watch('serviceHours')
  const serviceRate = watch('serviceRate')
  const resourceValue = watch('resourceValue')

  const selectedType = offerTypes.find((type: OfferType) => type.id === typeId) ?? offerTypes[0]
  const kind = selectedType.kind
  const typeLabel = t(`types.${typeId}.title`)
  const currency = global('currency')

  const fmt = (value: number | string) => formatNumber(value, { locale })

  const hours = Number(activityHours) || 0
  const seatsCount = Number(seats) || 1
  const seatPrice = Math.round((hours * activityRate) / Math.max(seatsCount, 1))
  const serviceValue = (Number(serviceHours) || 0) * serviceRate
  const resourceAmount = Number(resourceValue) || 0

  const summaryPrice = t('free')
  const paidPrice =
    kind === 'act'
      ? `${fmt(seatPrice)} ${currency}`
      : kind === 'svc'
        ? `${fmt(serviceValue)} ${currency}`
        : `${fmt(resourceAmount)} ${currency}`

  const priceKey = kind === 'act' ? t('summary.seatPrice') : t('summary.value')

  return (
    <div className="grid grid-cols-1 items-start gap-6 min-[981px]:grid-cols-[1.5fr_1fr]">
      <div>
        <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
          <SectionTitle icon={PlantIcon}>{t('typeTitle')}</SectionTitle>
          <p className="mt-2 mb-5.5 font-body text-[16.5px] font-medium leading-[1.95] text-soft">
            {t('typeSub')}
          </p>
          <Controller
            control={control}
            name="typeId"
            render={({ field }) => (
              <div
                className="grid grid-cols-1 gap-3 min-[421px]:grid-cols-2 min-[701px]:grid-cols-3"
                role="radiogroup"
                aria-label={t('typeTitle')}
              >
                {offerTypes.map((type: OfferType) => {
                  const selected = type.id === field.value
                  return (
                    <button
                      key={type.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => field.onChange(type.id)}
                      className="group block cursor-pointer text-center"
                    >
                      <span
                        className={cn(
                          'block rounded-card border-3 border-ink px-3.5 py-4 shadow-[4px_4px_0] shadow-ink transition-[background,transform] group-hover:-translate-x-px group-hover:-translate-y-0.5',
                          selected ? 'bg-gold' : 'bg-paper',
                        )}
                      >
                        <b className="block font-display text-[20px] font-normal leading-[1.3] text-soft">
                          {t(`types.${type.id}.title`)}
                        </b>
                        <span
                          className={cn(
                            'mt-1 block font-body text-[13.5px] font-medium leading-[1.7]',
                            selected ? 'text-ink' : 'text-soft',
                          )}
                        >
                          {t(`types.${type.id}.desc`)}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          />
        </Card>

        <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
          <SectionTitle icon={CirclesIcon}>{t('detailsTitle')}</SectionTitle>
          <div>
            <Form.Control name="title" label={t('titleLabel')} labelFor="offer-title">
              {(field) => (
                <Input
                  id="offer-title"
                  placeholder={t('titlePlaceholder')}
                  className={inputClassName}
                  {...field}
                />
              )}
            </Form.Control>

            <Form.Control
              name="description"
              label={t('descriptionLabel')}
              labelFor="offer-description"
            >
              {(field) => (
                <>
                  <Textarea
                    id="offer-description"
                    placeholder={t('descriptionPlaceholder')}
                    className={cn(inputClassName, 'min-h-35 resize-y')}
                    {...field}
                  />
                  <p className="mt-1.75 block font-body text-[13.5px] font-semibold leading-[1.7] text-soft">
                    {t('descriptionHint')}
                  </p>
                </>
              )}
            </Form.Control>

            <Form.Control name="category" label={t('categoryLabel')} labelFor="offer-category">
              {(field) => (
                <>
                  <Input
                    id="offer-category"
                    maxLength={14}
                    placeholder={t('categoryPlaceholder')}
                    className={inputClassName}
                    {...field}
                  />
                  <p className="mt-1.75 block font-body text-[13.5px] font-semibold leading-[1.7] text-soft">
                    {t('categoryHint')}
                  </p>
                </>
              )}
            </Form.Control>

            <Form.Control name="availability" label={t('availabilityLabel')} className="mb-5">
              {(field) => (
                <>
                  <div
                    className="flex flex-wrap items-center gap-6.5"
                    role="radiogroup"
                    aria-label={t('availabilityLabel')}
                  >
                    {(['fixed', 'open'] as const).map((option) => {
                      const selected = field.value === option
                      return (
                        <label
                          key={option}
                          className="inline-flex cursor-pointer items-center gap-3 font-body text-[16px] font-bold leading-[1.4]"
                        >
                          <input
                            type="radio"
                            name={field.name}
                            checked={selected}
                            onChange={() => field.onChange(option)}
                            onBlur={field.onBlur}
                            className="sr-only"
                          />
                          <span
                            className={cn(
                              'grid size-6.5 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink shadow-[2px_2px_0] shadow-ink transition-colors',
                              selected ? 'bg-gold' : 'bg-surface',
                            )}
                          >
                            {selected && <Check className="size-3.5" strokeWidth={3} />}
                          </span>
                          {t(option === 'fixed' ? 'availabilityFixed' : 'availabilityOpen')}
                        </label>
                      )
                    })}
                  </div>

                  {availability === 'fixed' && (
                    <div
                      className={cn(
                        'mt-3.5 grid grid-cols-1 gap-3.5',
                        kind === 'act' && 'min-[621px]:grid-cols-2',
                      )}
                    >
                      <div>
                        <Form.Control
                          name="from"
                          label={t('from')}
                          labelFor="offer-from"
                          className="mb-0"
                        >
                          {(fromField) => (
                            <DatePicker
                              id="offer-from"
                              placeholder={global('pickDate')}
                              value={(fromField.value as string) ?? ''}
                              onChange={fromField.onChange}
                              onBlur={fromField.onBlur}
                            />
                          )}
                        </Form.Control>
                        <Form.Control
                          name="to"
                          label={t('to')}
                          labelFor="offer-to"
                          className="mb-0 mt-3"
                        >
                          {(toField) => (
                            <DatePicker
                              id="offer-to"
                              placeholder={global('pickDate')}
                              value={(toField.value as string) ?? ''}
                              onChange={toField.onChange}
                              onBlur={toField.onBlur}
                            />
                          )}
                        </Form.Control>
                      </div>
                      {kind === 'act' && (
                        <div>
                          <Form.Control
                            name="scheduleFrom"
                            label={t('hours')}
                            labelFor="offer-hours"
                            className="mb-0"
                          >
                            {(schedField) => (
                              <Controller
                                control={control}
                                name="scheduleTo"
                                render={({ field: toField }) => (
                                  <TimeRangePicker
                                    id="offer-hours"
                                    placeholder={global('pickTime')}
                                    value={{
                                      from: (schedField.value as string) || undefined,
                                      to: (toField.value as string) || undefined,
                                    }}
                                    onChange={(range) => {
                                      schedField.onChange(range.from ?? '')
                                      toField.onChange(range.to ?? '')
                                    }}
                                  />
                                )}
                              />
                            )}
                          </Form.Control>
                          <Form.Control
                            name="deadline"
                            label={t('deadline')}
                            labelFor="offer-deadline"
                            className="mb-0 mt-3"
                          >
                            {(deadlineField) => (
                              <DatePicker
                                id="offer-deadline"
                                placeholder={global('pickDate')}
                                value={(deadlineField.value as string) ?? ''}
                                onChange={deadlineField.onChange}
                                onBlur={deadlineField.onBlur}
                              />
                            )}
                          </Form.Control>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </Form.Control>
          </div>
        </Card>

        <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
          <SectionTitle icon={BalanceIcon}>{t('pricingTitle')}</SectionTitle>

          <Controller
            control={control}
            name="pricing"
            render={({ field }) => (
              <>
                <div
                  className="mt-5.5 mb-3.5 flex flex-wrap gap-2.25"
                  role="radiogroup"
                  aria-label={t('pricingTitle')}
                >
                  {(['paid', 'free'] as const).map((option) => {
                    const selected = field.value === option
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => field.onChange(option)}
                        className={cn(
                          'rounded-full border-[2.5px] border-ink px-4.5 py-2 font-body text-[14.5px] font-extrabold transition-colors',
                          selected ? 'bg-ink text-surface' : 'bg-paper text-ink hover:bg-gold',
                        )}
                      >
                        {t(option === 'paid' ? 'paid' : 'free')}
                      </button>
                    )
                  })}
                </div>

                {field.value === 'paid' && (
                  <div>
                    {kind === 'act' && (
                      <div>
                        <div className="grid grid-cols-1 gap-3.5 min-[621px]:grid-cols-2">
                          <Form.Control
                            name="activityHours"
                            label={t('activityHours')}
                            labelFor="offer-activity-hours"
                            className="mb-0"
                          >
                            {(hoursField) => (
                              <>
                                <Input
                                  id="offer-activity-hours"
                                  inputMode="numeric"
                                  placeholder={t('activityHoursPlaceholder')}
                                  className={inputClassName}
                                  {...hoursField}
                                  onChange={(event) =>
                                    hoursField.onChange(digitsOnly(event.target.value))
                                  }
                                />
                                <p className="mt-1.75 font-body text-[13.5px] font-semibold leading-[1.7] text-soft">
                                  {t('activityHoursHint')}
                                </p>
                              </>
                            )}
                          </Form.Control>
                          <Form.Control
                            name="activityRate"
                            label={t('hourlyRate')}
                            className="mb-0"
                          >
                            {(rateField) => (
                              <RateButtons
                                value={rateField.value}
                                onChange={rateField.onChange}
                                label={t('hourlyRate')}
                              />
                            )}
                          </Form.Control>
                        </div>

                        <Form.Control
                          name="seats"
                          label={t('seats')}
                          labelFor="offer-seats"
                          className="mt-3.5"
                        >
                          {(seatsField) => (
                            <Input
                              id="offer-seats"
                              inputMode="numeric"
                              placeholder={t('seatsPlaceholder')}
                              className={inputClassName}
                              {...seatsField}
                              onChange={(event) =>
                                seatsField.onChange(digitsOnly(event.target.value))
                              }
                            />
                          )}
                        </Form.Control>

                        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-card border-3 border-ink bg-gold px-5.5 py-4.5 shadow-[4px_4px_0] shadow-ink">
                          <span className="min-w-40 flex-1 font-display text-[19px]">
                            {t('summary.seatPrice')}
                            <span className="mt-0.75 block font-body text-[14px] font-semibold text-soft">
                              {t('seatFormula', {
                                hours: fmt(hours),
                                rate: fmt(activityRate),
                                seats: fmt(seatsCount),
                              })}
                            </span>
                          </span>
                          <span>
                            <span className="block font-display text-[44px] leading-none">
                              {fmt(seatPrice)}
                              <small className="ms-1.5 text-[18px]">{currency}</small>
                            </span>
                            <span className="mt-1 block font-body text-[12.5px] font-semibold text-soft">
                              {t('vatNote')}
                            </span>
                          </span>
                        </div>
                      </div>
                    )}

                    {kind === 'svc' && (
                      <div>
                        <div className="grid grid-cols-1 gap-3.5 min-[621px]:grid-cols-2">
                          <Form.Control
                            name="serviceHours"
                            label={t('serviceHours')}
                            labelFor="offer-service-hours"
                            className="mb-0"
                          >
                            {(hoursField) => (
                              <Input
                                id="offer-service-hours"
                                inputMode="numeric"
                                placeholder={t('serviceHoursPlaceholder')}
                                className={inputClassName}
                                {...hoursField}
                                onChange={(event) =>
                                  hoursField.onChange(digitsOnly(event.target.value))
                                }
                              />
                            )}
                          </Form.Control>
                          <Form.Control name="serviceRate" label={t('hourlyRate')} className="mb-0">
                            {(rateField) => (
                              <RateButtons
                                value={rateField.value}
                                onChange={rateField.onChange}
                                label={t('hourlyRate')}
                              />
                            )}
                          </Form.Control>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-card border-3 border-ink bg-gold px-5.5 py-4.5 shadow-[4px_4px_0] shadow-ink">
                          <span className="min-w-40 flex-1 font-display text-[19px]">
                            {t('serviceValue')}
                            <span className="mt-0.75 block font-body text-[14px] font-semibold text-soft">
                              {t('serviceFormula', {
                                hours: fmt(serviceHours),
                                rate: fmt(serviceRate),
                              })}
                            </span>
                          </span>
                          <span>
                            <span className="block font-display text-[44px] leading-none">
                              {fmt(serviceValue)}
                              <small className="ms-1.5 text-[18px]">{currency}</small>
                            </span>
                            <span className="mt-1 block font-body text-[12.5px] font-semibold text-soft">
                              {t('vatNote')}
                            </span>
                          </span>
                        </div>
                      </div>
                    )}

                    {kind === 'res' && (
                      <Form.Control
                        name="resourceValue"
                        label={t('resourceValue')}
                        labelFor="offer-resource-value"
                      >
                        {(resField) => (
                          <>
                            <Input
                              id="offer-resource-value"
                              inputMode="numeric"
                              placeholder={t('resourcePlaceholder')}
                              className={inputClassName}
                              {...resField}
                              onChange={(event) =>
                                resField.onChange(digitsOnly(event.target.value))
                              }
                            />
                            <p className="mt-1.75 font-body text-[13.5px] font-semibold leading-[1.7] text-soft">
                              <b className="font-extrabold text-ink">{t('vatNote')}</b>{' '}
                              {t('resourceHint')}
                            </p>
                          </>
                        )}
                      </Form.Control>
                    )}
                  </div>
                )}
              </>
            )}
          />

          <PricingGuide ns="khalliKhalesOfferCreate" />

          <Button
            type="submit"
            loading={submitting}
            className="mt-4.5 h-auto w-full px-6.5 py-2.75 text-center text-[16px]"
          >
            {t('publish')}
          </Button>
        </Card>
      </div>

      <aside>
        <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
          <h2 className="font-display text-[22px] leading-[1.2]">{t('summary.title')}</h2>
          <div className="mt-3.5">
            <div className="flex justify-between gap-3 border-b-[2.5px] border-dashed border-ink/26 py-3 font-body text-[15.5px] font-bold">
              <span className="font-semibold text-soft">{t('summary.type')}</span>
              <span>{typeLabel}</span>
            </div>
            {kind === 'act' && (
              <div className="flex justify-between gap-3 border-b-[2.5px] border-dashed border-ink/26 py-3 font-body text-[15.5px] font-bold">
                <span className="font-semibold text-soft">{t('summary.seats')}</span>
                <span>{fmt(seatsCount)}</span>
              </div>
            )}
            <div className="flex justify-between gap-3 py-3 font-body text-[15.5px] font-bold">
              <span className="font-semibold text-soft">{priceKey}</span>
              <span>{pricing === 'free' ? summaryPrice : paidPrice}</span>
            </div>
          </div>
          <p className="mt-3 font-body text-[14.5px] font-medium leading-[1.85] text-soft">
            {t('summary.note')}
          </p>
        </Card>

        <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
          <h2 className="font-display text-[22px] leading-[1.2]">{t('cap.title')}</h2>
          <div className="mt-3.5 flex justify-between gap-3 py-3 font-body text-[15.5px] font-bold">
            <span className="font-semibold text-soft">{t('cap.used')}</span>
            <span>
              {fmt(monthlyCap.used)} / {fmt(monthlyCap.total)}
            </span>
          </div>
          <Progress value={monthlyCap.percent} className="mt-2.5" />
          <p className="mt-3 font-body text-[14.5px] font-medium leading-[1.85] text-soft">
            {t('cap.note')}
          </p>
        </Card>

        <Card
          effect="3d"
          className="mt-5.5 flex items-center gap-4 bg-gold px-6! pt-5! pb-5! shadow-[6px_6px_0]"
        >
          <span className="flex h-11.5 w-10.5 shrink-0 items-center justify-center">
            <Image src={KeyIcon} alt="" width={42} height={42} className="max-h-full max-w-full" />
          </span>
          <p className="min-w-50 flex-1 font-body text-[16px] font-semibold leading-[1.9]">
            <b className="font-display text-[18px] font-normal">{t('note.title')}</b>{' '}
            {t('note.body')}
          </p>
        </Card>
      </aside>
    </div>
  )
}
