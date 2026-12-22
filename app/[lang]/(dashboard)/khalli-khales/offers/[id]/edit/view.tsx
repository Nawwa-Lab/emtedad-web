'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { TimeRangePicker, type TimeRange } from '@/components/ui/time-range-picker'
import BalanceIcon from '@/icons/balance.svg'
import CirclesIcon from '@/icons/circles.svg'
import KeyIcon from '@/icons/key.svg'
import PlantIcon from '@/icons/plant.svg'
import { useRouter } from '@/i18n/navigation'
import { formatNumber } from '@/lib/utils'
import { khalliApi, type UpdateKhalliOfferInput } from '@/services/khalli'
import type { KhalliOfferDetail } from '@/services/khalli'
import { cn } from 'cn'
import { Check } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import { BackLink, PageHead } from '../../../components'
import { monthlyCap, offerTypes, type OfferType, type OfferTypeId } from '../../../data'
import {
  digitsOnly,
  Field,
  inputClassName,
  PricingGuide,
  RateButtons,
  SectionTitle,
} from '../../_shared'

const toDateValue = (value: string | null) => (value ? value.slice(0, 10) : '')

function toTimeRange(value: string | null): TimeRange {
  const [from, to] = value?.split('—').map((part) => part.trim()) ?? []
  return { from: from || undefined, to: to || undefined }
}

function deriveTypeId(offer: KhalliOfferDetail): OfferTypeId {
  if (offer.kind === 'activity') {
    const sub = offer.activitySubtype
    if (sub === 'workshop' || sub === 'course' || sub === 'program' || sub === 'event') return sub
    return 'workshop'
  }
  if (offer.kind === 'material_resource') return 'resource'
  return 'service'
}

export function EditOfferView({ offer }: { offer: KhalliOfferDetail }) {
  const t = useTranslations('khalliKhalesOfferCreate')
  const global = useTranslations('global')
  const locale = useLocale()
  const router = useRouter()

  const [typeId, setTypeId] = useState<OfferTypeId>(deriveTypeId(offer))
  const [availability, setAvailability] = useState<'fixed' | 'open'>(
    (offer.durationMode as 'fixed' | 'open') ?? 'fixed',
  )
  const [pricing, setPricing] = useState<'paid' | 'free'>(
    (offer.pricingMode as 'paid' | 'free') ?? 'paid',
  )
  const [title, setTitle] = useState(offer.title)
  const [description, setDescription] = useState(offer.description ?? '')
  const [category, setCategory] = useState(offer.tags[0]?.name ?? '')
  const [from, setFrom] = useState(toDateValue(offer.startsAt))
  const [to, setTo] = useState(toDateValue(offer.endsAt))
  const [schedule, setSchedule] = useState<TimeRange>(toTimeRange(offer.scheduleText))
  const [deadline, setDeadline] = useState(toDateValue(offer.registrationDeadline))

  const [activityHours, setActivityHours] = useState(String(offer.instructorHours ?? '12'))
  const [activityRate, setActivityRate] = useState(offer.hourlyRate ?? 5)
  const [seats, setSeats] = useState(String(offer.capacity ?? '12'))
  const [serviceHours, setServiceHours] = useState(String(offer.hours ?? '4'))
  const [serviceRate, setServiceRate] = useState(offer.hourlyRate ?? 5)
  const [resourceValue, setResourceValue] = useState(
    offer.kind === 'material_resource' ? String(offer.shahamhamValue ?? '') : '',
  )
  const [submitting, setSubmitting] = useState(false)

  const originalKind =
    offerTypes.find((t: OfferType) => t.id === deriveTypeId(offer))?.kind ?? 'act'
  const allowedTypes = offerTypes.filter((t: OfferType) => t.kind === originalKind)
  const selectedType = allowedTypes.find((type: OfferType) => type.id === typeId) ?? allowedTypes[0]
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

  const save = async () => {
    if (!title.trim()) return
    setSubmitting(true)
    try {
      const activitySubtype =
        kind === 'act' ? (typeId as 'workshop' | 'course' | 'program' | 'event') : undefined
      const base: UpdateKhalliOfferInput = {
        title: title.trim(),
        description: description.trim() || undefined,
        audience: 'public',
        pricingMode: pricing,
        tags: category.trim() ? [category.trim()] : undefined,
        durationMode: availability,
        activitySubtype,
        ...(availability === 'fixed' && {
          startsAt: from || undefined,
          endsAt: to || undefined,
          ...(kind === 'act' && {
            scheduleText:
              schedule.from && schedule.to ? `${schedule.from} — ${schedule.to}` : undefined,
            registrationDeadline: deadline || undefined,
          }),
        }),
      }

      if (pricing === 'paid') {
        if (kind === 'act') {
          base.instructorHours = hours
          base.hourlyRate = activityRate
          base.capacity = seatsCount
          base.shahamhamValue = seatPrice
        } else if (kind === 'svc') {
          base.hours = Number(serviceHours) || 0
          base.hourlyRate = serviceRate
          base.shahamhamValue = serviceValue
        } else {
          base.shahamhamValue = resourceAmount
        }
      }

      await khalliApi.updateOffer(offer.offerId, base)
      router.push(`/khalli-khales/offers/${offer.offerId}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <BackLink href={`/khalli-khales/offers/${offer.offerId}`} label={t('back')} />
      <PageHead title={t('editPageTitle')} subtitle={t('editPageDesc')} />

      <div className="grid grid-cols-1 items-start gap-6 min-[981px]:grid-cols-[1.5fr_1fr]">
        <div>
          <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
            <SectionTitle icon={PlantIcon}>{t('typeTitle')}</SectionTitle>
            <p className="mt-2 mb-5.5 font-body text-[16.5px] font-medium leading-[1.95] text-soft">
              {t('typeSub')}
            </p>
            <div
              className={`grid grid-cols-1 gap-3 min-[421px]:grid-cols-2 ${allowedTypes.length > 4 ? 'min-[701px]:grid-cols-3' : ''}`}
              role="radiogroup"
              aria-label={t('typeTitle')}
            >
              {allowedTypes.map((type: OfferType) => {
                const selected = type.id === typeId
                return (
                  <button
                    key={type.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTypeId(type.id)}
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
          </Card>

          <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
            <SectionTitle icon={CirclesIcon}>{t('detailsTitle')}</SectionTitle>
            <div>
              <Field label={t('titleLabel')} htmlFor="offer-title">
                <Input
                  id="offer-title"
                  placeholder={t('titlePlaceholder')}
                  className={inputClassName}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </Field>

              <Field
                label={t('descriptionLabel')}
                htmlFor="offer-description"
                hint={t('descriptionHint')}
              >
                <Textarea
                  id="offer-description"
                  placeholder={t('descriptionPlaceholder')}
                  className={cn(inputClassName, 'min-h-35 resize-y')}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </Field>

              <Field label={t('categoryLabel')} htmlFor="offer-category" hint={t('categoryHint')}>
                <Input
                  id="offer-category"
                  maxLength={14}
                  placeholder={t('categoryPlaceholder')}
                  className={inputClassName}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                />
              </Field>

              <div className="mb-5">
                <span className="mb-2.25 block font-body text-[15px] font-bold text-soft">
                  {t('availabilityLabel')}
                </span>
                <div
                  className="mt-2.5 flex flex-wrap items-center gap-6.5"
                  role="radiogroup"
                  aria-label={t('availabilityLabel')}
                >
                  {(['fixed', 'open'] as const).map((option) => {
                    const selected = availability === option
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setAvailability(option)}
                        className="inline-flex cursor-pointer items-center gap-3 font-body text-[16px] font-bold leading-[1.4]"
                      >
                        <span
                          className={cn(
                            'grid size-6.5 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink shadow-[2px_2px_0] shadow-ink transition-colors',
                            selected ? 'bg-gold' : 'bg-surface',
                          )}
                        >
                          {selected && <Check className="size-3.5" strokeWidth={3} />}
                        </span>
                        {t(option === 'fixed' ? 'availabilityFixed' : 'availabilityOpen')}
                      </button>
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
                      <Field label={t('from')} htmlFor="offer-from" className="mb-0">
                        <DatePicker
                          id="offer-from"
                          placeholder={global('pickDate')}
                          value={from}
                          onChange={setFrom}
                        />
                      </Field>
                      <Field label={t('to')} htmlFor="offer-to" className="mb-0 mt-3">
                        <DatePicker
                          id="offer-to"
                          placeholder={global('pickDate')}
                          value={to}
                          onChange={setTo}
                        />
                      </Field>
                    </div>
                    {kind === 'act' && (
                      <div>
                        <Field label={t('hours')} htmlFor="offer-hours" className="mb-0">
                          <TimeRangePicker
                            id="offer-hours"
                            placeholder={global('pickTime')}
                            value={schedule}
                            onChange={setSchedule}
                          />
                        </Field>
                        <Field label={t('deadline')} htmlFor="offer-deadline" className="mb-0 mt-3">
                          <DatePicker
                            id="offer-deadline"
                            placeholder={global('pickDate')}
                            value={deadline}
                            onChange={setDeadline}
                          />
                        </Field>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card effect="3d" className="mb-5.5 px-7.5! pt-7! pb-7! shadow-[6px_6px_0]">
            <SectionTitle icon={BalanceIcon}>{t('pricingTitle')}</SectionTitle>

            <div
              className="mt-5.5 mb-3.5 flex flex-wrap gap-2.25"
              role="radiogroup"
              aria-label={t('pricingTitle')}
            >
              {(['paid', 'free'] as const).map((option) => {
                const selected = pricing === option
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPricing(option)}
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

            {pricing === 'paid' && (
              <div>
                {kind === 'act' && (
                  <div>
                    <div className="grid grid-cols-1 gap-3.5 min-[621px]:grid-cols-2">
                      <Field
                        label={t('activityHours')}
                        htmlFor="offer-activity-hours"
                        hint={t('activityHoursHint')}
                        className="mb-0"
                      >
                        <Input
                          id="offer-activity-hours"
                          inputMode="numeric"
                          placeholder={t('activityHoursPlaceholder')}
                          value={activityHours}
                          onChange={(event) => setActivityHours(digitsOnly(event.target.value))}
                          className={inputClassName}
                        />
                      </Field>
                      <div>
                        <span className="mb-2.25 block font-body text-[15px] font-bold text-soft">
                          {t('hourlyRate')}
                        </span>
                        <RateButtons
                          value={activityRate}
                          onChange={setActivityRate}
                          label={t('hourlyRate')}
                        />
                      </div>
                    </div>

                    <Field label={t('seats')} htmlFor="offer-seats" className="mt-3.5">
                      <Input
                        id="offer-seats"
                        inputMode="numeric"
                        placeholder={t('seatsPlaceholder')}
                        value={seats}
                        onChange={(event) => setSeats(digitsOnly(event.target.value))}
                        className={inputClassName}
                      />
                    </Field>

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
                      <Field
                        label={t('serviceHours')}
                        htmlFor="offer-service-hours"
                        className="mb-0"
                      >
                        <Input
                          id="offer-service-hours"
                          inputMode="numeric"
                          placeholder={t('serviceHoursPlaceholder')}
                          value={serviceHours}
                          onChange={(event) => setServiceHours(digitsOnly(event.target.value))}
                          className={inputClassName}
                        />
                      </Field>
                      <div>
                        <span className="mb-2.25 block font-body text-[15px] font-bold text-soft">
                          {t('hourlyRate')}
                        </span>
                        <RateButtons
                          value={serviceRate}
                          onChange={setServiceRate}
                          label={t('hourlyRate')}
                        />
                      </div>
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
                  <Field label={t('resourceValue')} htmlFor="offer-resource-value">
                    <Input
                      id="offer-resource-value"
                      inputMode="numeric"
                      placeholder={t('resourcePlaceholder')}
                      value={resourceValue}
                      onChange={(event) => setResourceValue(digitsOnly(event.target.value))}
                      className={inputClassName}
                    />
                    <p className="mt-1.75 font-body text-[13.5px] font-semibold leading-[1.7] text-soft">
                      <b className="font-extrabold text-ink">{t('vatNote')}</b> {t('resourceHint')}
                    </p>
                  </Field>
                )}
              </div>
            )}

            <PricingGuide ns="khalliKhalesOfferCreate" />

            <Button
              type="button"
              onClick={save}
              loading={submitting}
              className="mt-4.5 h-auto w-full px-6.5 py-2.75 text-center text-[16px]"
            >
              {t('editSubmit')}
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
              <Image
                src={KeyIcon}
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
    </>
  )
}
