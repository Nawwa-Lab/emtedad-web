'use client'
import { Form } from '@/components/Form'
import { ImageDropzone, type AttachedImage } from '@/components/ImageDropzone'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import CirclesIcon from '@/icons/circles.svg'
import HandIcon from '@/icons/hand.svg'
import KeyIcon from '@/icons/key.svg'
import TargetIcon from '@/icons/target.svg'
import {
  createPostResourceSchema,
  type PostResourceFormValues,
} from '@/types/schemas/post-resource-schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useEffect, useMemo } from 'react'
import { useFormContext } from 'react-hook-form'
import { rateOptions } from './create/data'
import { useTeamMembers, type MemberOption } from '@/hooks/useTeamMembers'

const toEnglishDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

function DurationSection() {
  const { watch, setValue } = useFormContext<PostResourceFormValues>()
  const t = useTranslations('postResourceNamliya')
  const tGlobal = useTranslations('global')
  const duration = watch('duration')
  const durationUnit = watch('durationUnit') ?? 'days'

  return (
    <div className="mb-5">
      <span className="block font-bold text-[15px] text-soft mb-2.25 font-body">
        {t('timeTitle')}
      </span>
      <ToggleGroup
        value={duration ? [duration] : []}
        onValueChange={(value) => value[0] && setValue('duration', value[0] as 'any' | 'specific')}
      >
        <ToggleGroupItem value="any">{t('openDuration')}</ToggleGroupItem>
        <ToggleGroupItem value="specific">{t('specificDuration')}</ToggleGroupItem>
      </ToggleGroup>

      {duration === 'specific' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4">
          <div>
            <Form.Control<PostResourceFormValues>
              name="specificDuration"
              label={t('howMuch')}
              labelFor="resource-specific-duration"
              className="mb-2"
            >
              {(field, fieldState) => (
                <Input
                  id="resource-specific-duration"
                  placeholder={t('howMuchPlaceholder')}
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
              size="sm"
              className="mt-2"
              value={durationUnit ? [durationUnit] : []}
              onValueChange={(value) =>
                value[0] && setValue('durationUnit', value[0] as 'days' | 'hours')
              }
            >
              <ToggleGroupItem value="days">{t('days')}</ToggleGroupItem>
              <ToggleGroupItem value="hours">{t('hours')}</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div>
            <Form.Control<PostResourceFormValues>
              name="from"
              label={t('availableFrom')}
              labelFor="resource-from"
              className="mb-3"
            >
              {(field, fieldState) => (
                <DatePicker
                  id="resource-from"
                  placeholder={tGlobal('pickDate')}
                  aria-invalid={fieldState.invalid}
                  value={(field.value as string) ?? ''}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            </Form.Control>

            <Form.Control<PostResourceFormValues>
              name="to"
              label={t('until')}
              labelFor="resource-to"
            >
              {(field, fieldState) => (
                <DatePicker
                  id="resource-to"
                  placeholder={tGlobal('pickDate')}
                  aria-invalid={fieldState.invalid}
                  value={(field.value as string) ?? ''}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            </Form.Control>
          </div>
        </div>
      )}
    </div>
  )
}

function PricingSection() {
  const { watch, setValue } = useFormContext<PostResourceFormValues>()
  const t = useTranslations('postResourceNamliya')
  const pricingType = watch('pricingType')

  return (
    <div className="mb-5">
      <span className="block font-bold text-[15px] text-soft mb-2.25 font-body">
        {t('pricingTitle')}
      </span>
      <ToggleGroup
        size="sm"
        className="mb-3.5"
        value={pricingType ? [pricingType] : []}
        onValueChange={(value) => {
          const next = value[0]
          if (next === 'paid') {
            setValue('pricingType', 'paid')
            setValue('price', undefined)
          } else if (next === 'free') {
            setValue('pricingType', 'free')
            setValue('price', 0)
          }
        }}
      >
        <ToggleGroupItem value="paid">{t('paid')}</ToggleGroupItem>
        <ToggleGroupItem value="free">{t('free')}</ToggleGroupItem>
      </ToggleGroup>

      {pricingType === 'paid' && (
        <Form.Control<PostResourceFormValues>
          name="price"
          label={t('priceTitle')}
          labelFor="resource-price"
        >
          {(field, fieldState) => (
            <>
              <Input
                id="resource-price"
                inputMode="numeric"
                placeholder={t('pricePlaceholder')}
                aria-invalid={fieldState.invalid}
                {...field}
                value={field.value === undefined ? '' : String(field.value)}
                onChange={(e) => {
                  const val = toEnglishDigits(e.target.value).replace(/\D/g, '')
                  field.onChange(val === '' ? undefined : Number(val))
                }}
              />
              <p className="font-semibold text-[13.5px] font-body text-soft mt-1.75 leading-[1.7]">
                {t('vatHint')}
              </p>
            </>
          )}
        </Form.Control>
      )}

      <Card
        effect="flat"
        className="border-[2.5px] border-dashed border-ink rounded-[16px] p-4 sm:p-5 mt-4 bg-paper"
      >
        <CardTitle className="font-display text-[18px] mb-2 block font-normal">
          {t('pricingGuideTitle')}
        </CardTitle>
        <ul className="space-y-1.5">
          {((t.raw('pricingGuide') as string[]) ?? []).map((_, index) => (
            <li
              key={index}
              className="font-medium font-body text-[14.5px] text-soft leading-[1.9] ps-5 relative mb-1.25"
            >
              <span className="absolute inset-s-0.5 top-2.75 size-2 shrink-0 rounded-full border-2 border-ink bg-gold" />
              <span>
                {t.rich(`pricingGuide.${index}`, {
                  b: (chunks) => <strong className="font-extrabold text-ink">{chunks}</strong>,
                })}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

function GuaranteesSection({
  submitLabel,
  memberResponsible,
}: {
  submitLabel: string
  memberResponsible: MemberOption[]
}) {
  const { watch, setValue } = useFormContext<PostResourceFormValues>()
  const t = useTranslations('postResourceNamliya')
  const locale = useLocale()

  const cashDeposit = watch('cashDeposit') ?? false
  const supervisedUse = watch('supervisedUse') ?? false
  const supervisorHoursRaw = watch('supervisorHours')
  const selectedRate = watch('supervisorRate') ?? 5

  const hours = Number(supervisorHoursRaw) || 0
  const rate = Number(selectedRate) || 0
  const totalSupervision = hours * rate

  const fmt = (n: number) => n.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')

  useEffect(() => {
    setValue('supervisorPrice', totalSupervision)
  }, [totalSupervision, setValue])

  return (
    <Card className="p-7 mb-5.5 bg-surface">
      <h2 className="font-display text-[27px] leading-[1.2] flex items-center gap-3.25 mb-2 font-normal">
        <Image src={HandIcon} alt="" width={36} height={36} className="shrink-0" />
        {t('guaranteesTitle')}
      </h2>
      <p className="font-medium font-body text-[16.5px] text-soft leading-[1.95] mt-2 mb-5.5">
        {t('guaranteesDesc')}
      </p>

      <div className="flex items-center gap-4 bg-paper border-[2.5px] border-ink rounded-[16px] p-4 sm:p-4.5 flex-wrap mb-4">
        <div className="flex-1 min-w-45">
          <b className="font-display text-[20px] leading-[1.3] block">{t('cashDeposit')}</b>
          <span className="font-body font-medium text-[14.5px] text-soft leading-[1.8] block mt-0.75">
            {t('cashDepositDesc')}
          </span>
        </div>
        <Switch
          checked={cashDeposit}
          onCheckedChange={(val) => {
            setValue('cashDeposit', val)
            if (!val) setValue('depositValue', undefined)
          }}
          id="swDep"
          aria-label={t('cashDeposit')}
        />
      </div>

      {cashDeposit && (
        <Form.Control<PostResourceFormValues>
          name="depositValue"
          label={t('depositValue')}
          labelFor="resource-deposit-value"
          className="mb-4"
        >
          {(field, fieldState) => (
            <Input
              id="resource-deposit-value"
              inputMode="numeric"
              placeholder={t('depositValuePlaceholder')}
              aria-invalid={fieldState.invalid}
              {...field}
              value={field.value === undefined ? '' : String(field.value)}
              onChange={(e) => {
                const val = toEnglishDigits(e.target.value).replace(/\D/g, '')
                field.onChange(val === '' ? undefined : Number(val))
              }}
            />
          )}
        </Form.Control>
      )}

      <div className="flex items-center gap-4 bg-paper border-[2.5px] border-ink rounded-[16px] p-4 sm:p-4.5 flex-wrap mb-4">
        <div className="flex-1 min-w-45">
          <b className="font-display text-[20px] leading-[1.3] block">{t('supervisedUse')}</b>
          <span className="font-body font-medium text-[14.5px] text-soft leading-[1.8] block mt-0.75">
            {t('supervisedUseDesc')}
          </span>
        </div>
        <Switch
          checked={supervisedUse}
          onCheckedChange={(val) => {
            setValue('supervisedUse', val)
            if (!val) {
              setValue('supervisor', undefined)
              setValue('supervisorHours', undefined)
              setValue('supervisorPrice', undefined)
            } else {
              setValue('supervisor', memberResponsible[0]?.value ?? '')
              setValue('supervisorRate', 5)
            }
          }}
          id="swSup"
          aria-label={t('supervisedUse')}
        />
      </div>

      {supervisedUse && (
        <div className="space-y-4 mb-4">
          <Form.Control<PostResourceFormValues>
            name="supervisor"
            label={t('supervisor')}
            labelFor="resource-supervisor"
          >
            {(field, fieldState) => (
              <Select
                items={memberResponsible}
                name={field.name}
                value={(field.value as string) || memberResponsible[0]?.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger id="resource-supervisor" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder={memberResponsible[0]?.label ?? t('supervisor')} />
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

          <Form.Control<PostResourceFormValues>
            name="supervisorHours"
            label={t('supervisorHours')}
            labelFor="resource-supervisor-hours"
          >
            {(field, fieldState) => (
              <Input
                id="resource-supervisor-hours"
                inputMode="numeric"
                placeholder={t('supervisorHoursPlaceholder')}
                aria-invalid={fieldState.invalid}
                {...field}
                value={field.value === undefined ? '' : String(field.value)}
                onChange={(e) => {
                  const val = toEnglishDigits(e.target.value).replace(/\D/g, '')
                  field.onChange(val === '' ? undefined : Number(val))
                }}
              />
            )}
          </Form.Control>

          <div>
            <span className="block font-bold text-[15px] text-soft mb-2.25 font-body">
              {t('hourlyRate')}
            </span>
            <ToggleGroup
              variant="default"
              shape="square"
              effect="3d"
              spacing={2.5}
              aria-label={t('hourlyRate')}
              value={selectedRate ? [String(selectedRate)] : []}
              onValueChange={(value) => value[0] && setValue('supervisorRate', Number(value[0]))}
            >
              {rateOptions.map((option) => (
                <ToggleGroupItem
                  key={option.value}
                  value={String(option.value)}
                  className="w-13 h-13 bg-paper text-[24px] font-display leading-none hover:bg-gold"
                >
                  {locale === 'ar' ? option.labelAr : option.labelEn}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="flex items-center justify-between gap-4 flex-wrap bg-gold border-3 border-ink rounded-[16px] p-4.5 sm:p-5.5 mt-4 shadow-[4px_4px_0_#1a1714]">
            <div className="font-display text-[19px] flex-1 min-w-40">
              <span>{t('supervisionValue')}</span>
              <span className="block font-body font-semibold text-[14px] text-soft mt-0.75">
                {hours > 0 ? t('hoursTimesRate', { hours: fmt(hours), rate: fmt(rate) }) : '—'}
              </span>
            </div>
            <div>
              <span className="block font-display text-[44px] leading-none font-feature-tnum">
                {hours > 0 ? fmt(totalSupervision) : '—'}
                <small className="text-[18px] ms-1.5 font-normal">{t('currency')}</small>
              </span>
              <span className="block font-body font-semibold text-[12.5px] text-soft mt-1">
                {t('vatNote')}
              </span>
            </div>
          </div>
        </div>
      )}

      <Button
        type="submit"
        className="w-full text-center mt-2 font-body font-extrabold text-[16px] py-3 rounded-full"
      >
        {submitLabel}
      </Button>
    </Card>
  )
}

function CostSummaryAside() {
  const { watch } = useFormContext<PostResourceFormValues>()
  const t = useTranslations('postResourceNamliya')
  const locale = useLocale()
  const fmt = (n: number) => n.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')

  const pricingType = watch('pricingType')
  const price = watch('price')
  const supervisedUse = watch('supervisedUse')
  const supervisorPrice = watch('supervisorPrice')
  const cashDeposit = watch('cashDeposit')
  const depositValue = watch('depositValue')

  return (
    <aside>
      <Card className="p-7 mb-5.5 bg-surface">
        <h2 className="font-display text-[22px] leading-[1.2] mb-3.5 font-normal">
          {t('summaryTitle')}
        </h2>
        <div className="flex justify-between gap-3 py-3 border-b-[2.5px] border-dashed border-ink/25 font-bold text-[15.5px]">
          <span className="font-semibold text-soft">{t('loanValue')}</span>
          <span>
            {pricingType === 'free'
              ? t('free')
              : price !== undefined && price > 0
                ? `${fmt(price)} ${t('currency')}`
                : '—'}
          </span>
        </div>
        {supervisedUse && (
          <div className="flex justify-between gap-3 py-3 border-b-[2.5px] border-dashed border-ink/25 font-bold text-[15.5px]">
            <span className="font-semibold text-soft">{t('supervision')}</span>
            <span>
              {supervisorPrice !== undefined && supervisorPrice > 0
                ? `${fmt(supervisorPrice)} ${t('currency')}`
                : '—'}
            </span>
          </div>
        )}
        <div className="flex justify-between gap-3 py-3 border-b-[2.5px] border-dashed border-ink/25 font-bold text-[15.5px]">
          <span className="font-semibold text-soft">{t('vatLabel')}</span>
          <span>{t('onShahama')}</span>
        </div>
        {cashDeposit && (
          <div className="flex justify-between gap-3 py-3 border-b-[2.5px] border-dashed border-ink/25 font-bold text-[15.5px]">
            <span className="font-semibold text-soft">{t('cashDepositSummary')}</span>
            <span>
              {depositValue !== undefined && depositValue > 0
                ? `${fmt(depositValue)} ${t('currencyEgp')}`
                : '—'}
            </span>
          </div>
        )}
        <p className="font-medium font-body text-[14.5px] text-soft leading-[1.85] mt-3">
          {t('summaryNote')}
        </p>
      </Card>

      <Card className="bg-gold border-3 border-ink rounded-panel p-5 sm:p-6 shadow-[6px_6px_0_#1a1714] flex items-center gap-4 mt-5.5">
        <Image src={KeyIcon} alt="" width={42} height={46} className="shrink-0" />
        <div className="font-body font-semibold text-[16px] leading-[1.9] flex-1 min-w-50">
          <b className="font-display text-[18px]">{t('adminOnlyTitle')} </b>
          <span>{t('adminOnlyDesc')}</span>
        </div>
      </Card>
    </aside>
  )
}

export type ResourceOfferFormProps = {
  defaultValues: PostResourceFormValues
  onSubmit: (data: PostResourceFormValues) => void | Promise<void>
  submitLabel?: string
  isEdit?: boolean
}

export function ResourceOfferForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isEdit = false,
}: ResourceOfferFormProps) {
  const t = useTranslations('postResourceNamliya')
  const { members: memberResponsible } = useTeamMembers()

  const schema = useMemo(() => {
    const base = createPostResourceSchema({
      imagesRequired: t('validation.imagesRequired'),
      imagesMax: t('validation.imagesMax'),
      titleRequired: t('validation.titleRequired'),
      titleMin: t('validation.titleMin'),
      descriptionRequired: t('validation.descriptionRequired'),
      categoryRequired: t('validation.categoryRequired'),
      priceRequired: t('validation.priceRequired'),
      pricePositive: t('validation.pricePositive'),
      memberRequired: t('validation.memberRequired'),
      depositValueRequired: t('validation.depositValueRequired'),
      depositValuePositive: t('validation.depositValuePositive'),
      supervisorRequired: t('validation.supervisorRequired'),
      supervisorPriceRequired: t('validation.supervisorPriceRequired'),
      supervisorPricePositive: t('validation.supervisorPricePositive'),
      specificDurationRequired: t('validation.specificDurationRequired'),
      durationRangeInvalid: t('validation.durationRangeInvalid'),
    })
    if (!isEdit) return base
    // In edit mode, existing offers may have no images, empty description, or
    // no tags — don't block submit on those.
    return z.object({
      images: z.array(z.any()).optional(),
      title: z.string().min(1, t('validation.titleRequired')),
      description: z.string().optional(),
      category: z.string().optional(),
      pricingType: z.enum(['paid', 'free']),
      price: z.number().optional(),
      duration: z.enum(['any', 'specific']),
      specificDuration: z.string().optional(),
      durationUnit: z.enum(['days', 'hours']).optional(),
      from: z.string().optional(),
      to: z.string().optional(),
      cashDeposit: z.boolean().optional(),
      depositValue: z.number().optional(),
      supervisedUse: z.boolean().optional(),
      supervisor: z.string().optional(),
      supervisorHours: z.number().optional(),
      supervisorRate: z.number().optional(),
      supervisorPrice: z.number().optional(),
    }) as unknown as typeof base
  }, [t, isEdit])

  return (
    <Form resolver={zodResolver(schema)} defaultValues={defaultValues} onSubmit={onSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
        <div>
          <Card className="p-7 mb-5.5 bg-surface">
            <h2 className="font-display text-[27px] leading-[1.2] flex items-center gap-3.25 mb-2 font-normal">
              <Image src={TargetIcon} alt="" width={36} height={36} className="shrink-0" />
              {t('imagesTitle')}
            </h2>
            <p className="font-medium font-body text-[16.5px] text-soft leading-[1.95] mt-2 mb-5.5">
              {t('imagesDesc')}
            </p>
            <Form.Control<PostResourceFormValues>
              name="images"
              label={t('imagesTitle')}
              className="mb-4.5"
            >
              {(field, fieldState) => (
                <ImageDropzone
                  maxImages={6}
                  value={(field.value as AttachedImage[]) ?? []}
                  onChange={field.onChange}
                  invalid={fieldState.invalid}
                />
              )}
            </Form.Control>
          </Card>

          <Card className="p-7 mb-5.5 bg-surface">
            <h2 className="font-display text-[27px] leading-[1.2] flex items-center gap-3.25 mb-2 font-normal">
              <Image src={CirclesIcon} alt="" width={36} height={36} className="shrink-0" />
              {t('detailsTitle')}
            </h2>

            <Form.Control<PostResourceFormValues>
              name="title"
              label={t('offerTypeTitle')}
              labelFor="resource-title"
            >
              {(field, fieldState) => (
                <Input
                  id="resource-title"
                  placeholder={t('offerTypePlaceholder')}
                  aria-invalid={fieldState.invalid}
                  {...field}
                  value={(field.value as string) ?? ''}
                />
              )}
            </Form.Control>

            <Form.Control<PostResourceFormValues>
              name="description"
              label={t('descriptionTitle')}
              labelFor="resource-description"
            >
              {(field, fieldState) => (
                <Textarea
                  id="resource-description"
                  placeholder={t('descriptionPlaceholder')}
                  aria-invalid={fieldState.invalid}
                  className="min-h-35 resize-y"
                  {...field}
                  value={(field.value as string) ?? ''}
                />
              )}
            </Form.Control>

            <Form.Control<PostResourceFormValues>
              name="category"
              label={t('resourceCategory')}
              labelFor="resource-category"
            >
              {(field, fieldState) => (
                <>
                  <Input
                    id="resource-category"
                    maxLength={14}
                    placeholder={t('categoryPlaceholder')}
                    aria-invalid={fieldState.invalid}
                    {...field}
                    value={(field.value as string) ?? ''}
                  />
                  <p className="font-semibold text-[13.5px] font-body text-soft mt-1.75 leading-[1.7]">
                    {t('categoryHint')}
                  </p>
                </>
              )}
            </Form.Control>

            <DurationSection />

            <PricingSection />
          </Card>

          <GuaranteesSection
            submitLabel={submitLabel ?? t('post')}
            memberResponsible={memberResponsible}
          />
        </div>

        <CostSummaryAside />
      </div>
    </Form>
  )
}

export function toCreateResourcePayloadFromForm(data: PostResourceFormValues) {
  return {
    title: data.title,
    description: data.description,
    pricingMode: data.pricingType,
    shahamhamValue: data.price,
    durationMode: (data.duration === 'specific' ? 'fixed' : 'open') as 'fixed' | 'open',
    duration:
      data.duration === 'specific' && data.specificDuration
        ? Number(data.specificDuration)
        : undefined,
    durationUnit:
      data.duration === 'specific'
        ? ((data.durationUnit?.toLowerCase() as 'hours' | 'days') ?? 'days')
        : undefined,
    startsAt: data.from || undefined,
    endsAt: data.to || undefined,
    cashDepositEgp: data.cashDeposit ? data.depositValue : undefined,
    hasExternalVat14Percent: data.pricingType === 'paid' || undefined,
    supervision: data.supervisedUse
      ? { hours: data.supervisorHours ?? 1, hourlyRate: data.supervisorRate ?? 1 }
      : undefined,
    assignedWorkerId: data.supervisor || undefined,
  }
}
