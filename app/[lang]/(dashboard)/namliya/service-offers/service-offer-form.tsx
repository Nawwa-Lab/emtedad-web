'use client'
import { Form } from '@/components/Form'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { FieldTitle } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import {
  createPostServiceSchema,
  type PostServiceFormValues,
} from '@/types/schemas/post-service-schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useMemo } from 'react'
import { useFormContext } from 'react-hook-form'
import { useTeamMembers } from '@/hooks/useTeamMembers'
import CirclesIcon from '@/icons/circles.svg'
import Image from 'next/image'

const toEnglishDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

const rateOptions = [
  { value: 1, labelAr: '١', labelEn: '1' },
  { value: 2, labelAr: '٢', labelEn: '2' },
  { value: 3, labelAr: '٣', labelEn: '3' },
  { value: 4, labelAr: '٤', labelEn: '4' },
  { value: 5, labelAr: '٥', labelEn: '5' },
]

function DurationToggle({ labels }: { labels: { any: string; specific: string } }) {
  const { watch, setValue } = useFormContext<PostServiceFormValues>()
  const selectedDuration = watch('duration')

  return (
    <ToggleGroup
      value={selectedDuration ? [selectedDuration] : []}
      onValueChange={(value) => {
        const next = value[0]
        if (next === 'any') {
          setValue('duration', 'any')
          setValue('specificDuration', '')
          setValue('from', '')
          setValue('to', '')
        } else if (next === 'specific') {
          setValue('duration', 'specific')
        }
      }}
    >
      <ToggleGroupItem value="any">{labels.any}</ToggleGroupItem>
      <ToggleGroupItem value="specific">{labels.specific}</ToggleGroupItem>
    </ToggleGroup>
  )
}

function SpecificDurationField({ label, placeholder }: { label: string; placeholder: string }) {
  const { watch, setValue } = useFormContext<PostServiceFormValues>()
  const duration = watch('duration')
  const durationUnit = watch('durationUnit') ?? 'Hours'
  const t = useTranslations('postServiceNamliya')
  const global = useTranslations('global')

  if (duration !== 'specific') return null

  const timeframes = t.raw('timeframe') as Record<string, string>

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3.5">
      <div>
        <Form.Control<PostServiceFormValues>
          name="specificDuration"
          label={label}
          labelFor="service-specific-duration"
          className="mb-2"
        >
          {(field, fieldState) => (
            <Input
              id="service-specific-duration"
              placeholder={placeholder}
              inputMode="numeric"
              aria-invalid={fieldState.invalid}
              {...field}
              value={(field.value as string) ?? ''}
              onChange={(e) => {
                const digits = toEnglishDigits(e.target.value).replace(/\D/g, '')
                field.onChange(digits)
              }}
            />
          )}
        </Form.Control>
        <ToggleGroup
          className="mt-2"
          value={durationUnit ? [durationUnit] : []}
          onValueChange={(value) => value[0] && setValue('durationUnit', value[0])}
        >
          {Object.entries(timeframes).map(([key, item]) => (
            <ToggleGroupItem key={key} value={key}>
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div>
        <Form.Control<PostServiceFormValues>
          name="from"
          label={t('from')}
          labelFor="service-from"
          className="mb-3.5"
        >
          {(field, fieldState) => (
            <DatePicker
              id="service-from"
              placeholder={global('pickDate')}
              aria-invalid={fieldState.invalid}
              value={(field.value as string) ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        </Form.Control>
        <Form.Control<PostServiceFormValues>
          name="to"
          label={t('to')}
          labelFor="service-to"
          className="mb-3.5"
        >
          {(field, fieldState) => (
            <DatePicker
              id="service-to"
              placeholder={global('pickDate')}
              aria-invalid={fieldState.invalid}
              value={(field.value as string) ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        </Form.Control>
      </div>
    </div>
  )
}

function PricingToggle({ labels }: { labels: { paid: string; free: string } }) {
  const { watch, setValue } = useFormContext<PostServiceFormValues>()
  const pricingType = watch('pricingType')

  return (
    <ToggleGroup
      value={pricingType ? [pricingType] : []}
      onValueChange={(value) => {
        const next = value[0]
        if (next === 'paid') {
          setValue('pricingType', 'paid')
          setValue('hourlyRate', 5, { shouldValidate: true })
          setValue('serviceHours', '7', { shouldValidate: true })
          setValue('price', 35, { shouldValidate: true })
        } else if (next === 'free') {
          setValue('pricingType', 'free')
          setValue('hourlyRate', undefined)
          setValue('serviceHours', '')
          setValue('price', 0)
        }
      }}
    >
      <ToggleGroupItem value="paid">{labels.paid}</ToggleGroupItem>
      <ToggleGroupItem value="free">{labels.free}</ToggleGroupItem>
    </ToggleGroup>
  )
}

function SpecificPricingField({
  serviceHoursLabel,
  hourlyRateLabel,
  placeholder,
}: {
  serviceHoursLabel: string
  hourlyRateLabel: string
  placeholder: string
}) {
  const { watch, setValue } = useFormContext<PostServiceFormValues>()
  const locale = useLocale()
  const t = useTranslations('postServiceNamliya')

  const pricingType = watch('pricingType')
  const selectedRate = watch('hourlyRate')
  const hoursRaw = watch('serviceHours') as string | undefined

  const hours = Number(hoursRaw) || 0
  const rate = Number(selectedRate) || 0
  const total = hours * rate

  const fmt = (n: number) => n.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')

  useEffect(() => {
    if (pricingType === 'paid') {
      setValue('price', total, { shouldValidate: true })
    }
  }, [pricingType, total, setValue])

  if (pricingType !== 'paid') return null

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3.5">
        <div>
          <Form.Control<PostServiceFormValues>
            name="serviceHours"
            label={serviceHoursLabel}
            labelFor="service-hours"
          >
            {(field, fieldState) => (
              <Input
                id="service-hours"
                inputMode="numeric"
                placeholder={placeholder}
                aria-invalid={fieldState.invalid}
                {...field}
                value={(field.value as string) ?? ''}
                onChange={(e) => {
                  const digitsOnly = toEnglishDigits(e.target.value).replace(/\D/g, '')
                  field.onChange(digitsOnly)
                }}
              />
            )}
          </Form.Control>
        </div>

        <div>
          <Form.Control<PostServiceFormValues>
            name="hourlyRate"
            label={hourlyRateLabel}
            labelFor="hourly-rate"
          >
            {(_, fieldState) => (
              <ToggleGroup
                id="hourly-rate"
                variant="default"
                shape="square"
                effect="3d"
                className="flex w-full"
                value={selectedRate ? [String(selectedRate)] : []}
                onValueChange={(value) =>
                  value[0] && setValue('hourlyRate', Number(value[0]), { shouldValidate: true })
                }
              >
                {rateOptions.map((option) => (
                  <ToggleGroupItem
                    key={option.value}
                    value={String(option.value)}
                    className={cn(
                      'flex-1 h-13.5 bg-paper text-[22px] font-display font-bold hover:bg-gold',
                      fieldState.invalid && !selectedRate && 'border-red',
                    )}
                  >
                    {locale === 'ar' ? option.labelAr : option.labelEn}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
          </Form.Control>
        </div>

        <Card className="sm:col-span-2 bg-gold p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="font-display text-[19px] flex-1 min-w-40">
              <p>{t('serviceValue')}</p>
              <p className="font-body text-[14px] font-semibold text-soft mt-0.75">
                {t('hoursTimesRate', { hours: fmt(hours), rate: fmt(rate) })}
              </p>
            </div>

            <div>
              <p className="font-display text-[44px] leading-none">
                <span>{fmt(total)}</span>{' '}
                <span className="text-[18px] ms-1.5">{t('currency')}</span>
              </p>
              <p className=" font-semibold text-[12.5px] text-soft mt-1">{t('vatNote')}</p>
            </div>
          </div>
        </Card>
      </div>
      <p className="font-semibold font-body text-[13.5px] text-soft mt-1.75 leading-[1.7]">
        {t('priceNote')}
      </p>
    </>
  )
}

export type ServiceOfferFormProps = {
  defaultValues: PostServiceFormValues
  onSubmit: (data: PostServiceFormValues) => void | Promise<void>
  submitLabel?: string
}

export function ServiceOfferForm({ defaultValues, onSubmit, submitLabel }: ServiceOfferFormProps) {
  const t = useTranslations('postServiceNamliya')
  const { members: memberResponsible } = useTeamMembers()

  const schema = useMemo(
    () =>
      createPostServiceSchema({
        titleRequired: t('validation.titleRequired'),
        titleMin: t('validation.titleMin'),
        descriptionRequired: t('validation.descriptionRequired'),
        categoryRequired: t('validation.categoryRequired'),
        priceRequired: t('validation.priceRequired'),
        pricePositive: t('validation.pricePositive'),
        memberRequired: t('validation.memberRequired'),
        specificDurationRequired: t('validation.specificDurationRequired'),
        durationRangeInvalid: t('validation.durationRangeInvalid'),
        serviceHoursRequired: t('validation.serviceHoursRequired'),
        hourlyRateRequired: t('validation.hourlyRateRequired'),
      }),
    [t],
  )

  return (
    <Card className="p-4 sm:p-7">
      <FieldTitle className="font-display font-bold text-lg sm:text-[23px] mb-5 flex items-center gap-3.5">
        <Image src={CirclesIcon} alt="" width={36} height={36} />
        {t('addPostTitle')}
      </FieldTitle>
      <p className="font-medium font-body text-[16.5px] text-soft leading-[1.95] mt-2 mb-5.5">
        {t('addPostDesc')}
      </p>
      <Form resolver={zodResolver(schema)} defaultValues={defaultValues} onSubmit={onSubmit}>
        <Form.Control<PostServiceFormValues>
          name="title"
          label={t('offerTypeTitle')}
          labelFor="service-title"
        >
          {(field, fieldState) => (
            <Input
              id="service-title"
              placeholder={t('offerTypePlaceholder')}
              aria-invalid={fieldState.invalid}
              {...field}
              value={(field.value as string) ?? ''}
            />
          )}
        </Form.Control>

        <Form.Control<PostServiceFormValues>
          name="description"
          label={t('descriptionTitle')}
          labelFor="service-description"
        >
          {(field, fieldState) => (
            <>
              <Textarea
                id="service-description"
                placeholder={t('descriptionPlaceholder')}
                aria-invalid={fieldState.invalid}
                {...field}
                value={(field.value as string) ?? ''}
              />
              <p className="font-semibold text-[13.5px] font-body text-soft mt-1.75 leading-[1.7]">
                {t('descNotice')}
              </p>
            </>
          )}
        </Form.Control>

        <Form.Control<PostServiceFormValues>
          name="category"
          label={t('serviceCategory')}
          labelFor="service-category"
        >
          {(field, fieldState) => (
            <>
              <Input
                id="service-category"
                placeholder={t('categoryPlaceholder')}
                aria-invalid={fieldState.invalid}
                {...field}
                value={(field.value as string) ?? ''}
              />
              <p className="font-semibold font-body text-[13.5px] text-soft mt-1.75 leading-[1.7]">
                {t('categoryNotice')}
              </p>
            </>
          )}
        </Form.Control>

        <Form.Control<PostServiceFormValues>
          name="duration"
          label={t('timeTitle')}
          className="mb-3.5"
        >
          {() => <DurationToggle labels={{ any: t('anytime'), specific: t('specificTime') }} />}
        </Form.Control>

        <SpecificDurationField
          label={t('specificDuration')}
          placeholder={t('specificDurationPlaceholder')}
        />

        <Form.Control<PostServiceFormValues>
          name="pricingType"
          label={t('pricingTitle')}
          className="mb-3.5"
        >
          {() => <PricingToggle labels={{ paid: t('paid'), free: t('free') }} />}
        </Form.Control>

        <SpecificPricingField
          serviceHoursLabel={t('serviceHours')}
          hourlyRateLabel={t('hourlyRate')}
          placeholder={t('serviceHoursPlaceholder')}
        />

        <Card
          effect="flat"
          className="border-[2.5px] border-dashed border-ink py-4 px-5 mt-4 mb-2 bg-paper"
        >
          <CardTitle className="font-display text-[18px] mb-2">{t('priceInfoNote')}</CardTitle>
          <ul className="space-y-1.5">
            {((t.raw('priceData') as string[]) ?? []).map((_, index) => (
              <li
                key={index}
                className="font-medium font-body text-[14.5px] text-soft leading-[1.9] ps-5 relative mb-1.25"
              >
                <span className="absolute inset-s-0 top-[0.8em] size-2.5 shrink-0 rounded-full border-2 border-ink bg-gold" />
                <span>
                  {t.rich(`priceData.${index}`, {
                    b: (chunks) => <strong className="font-extra-bold text-ink">{chunks}</strong>,
                  })}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Form.Control<PostServiceFormValues>
          name="member"
          label={t('memberResponsible')}
          labelFor="service-member"
        >
          {(field, fieldState) => (
            <Select
              items={memberResponsible}
              name={field.name}
              value={field.value as string}
              onValueChange={field.onChange}
            >
              <SelectTrigger id="service-member" aria-invalid={fieldState.invalid}>
                <SelectValue placeholder={memberResponsible[0]?.label ?? t('memberResponsible')} />
              </SelectTrigger>
              <SelectContent side="bottom" sideOffset={0} alignItemWithTrigger={false}>
                <SelectGroup>
                  {memberResponsible.map((item) => (
                    <SelectItem
                      key={item.value}
                      value={item.value}
                      className="focus:bg-line focus:text-ink [aria-selected]:bg-line [aria-selected]:text-ink"
                    >
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        </Form.Control>

        <Button type="submit" className="mt-1.5 w-full text-center">
          {submitLabel ?? t('post')}
        </Button>
      </Form>
    </Card>
  )
}

export function toCreateOfferPayloadFromForm(data: PostServiceFormValues) {
  const hours = data.serviceHours ? Number(data.serviceHours) : undefined
  return {
    title: data.title,
    description: data.description,
    pricingMode: data.pricingType,
    shahamhamValue: data.price,
    hours: data.pricingType === 'paid' ? hours : undefined,
    hourlyRate: data.pricingType === 'paid' ? data.hourlyRate : undefined,
    durationMode: (data.duration === 'specific' ? 'fixed' : 'open') as 'fixed' | 'open',
    duration:
      data.duration === 'specific' && data.specificDuration
        ? Number(data.specificDuration)
        : undefined,
    durationUnit:
      data.duration === 'specific'
        ? ((data.durationUnit?.toLowerCase() as 'hours' | 'days' | 'sessions') ?? 'hours')
        : undefined,
    startsAt: data.from || undefined,
    endsAt: data.to || undefined,
    assignedWorkerId: data.member || undefined,
  }
}
