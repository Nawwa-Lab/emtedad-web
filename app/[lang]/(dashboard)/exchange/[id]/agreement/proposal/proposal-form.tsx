'use client'

import { Form } from '@/components/Form'
import { Button, buttonVariants } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Link, useRouter } from '@/i18n/navigation'
import BalanceIcon from '@/icons/balance.svg'
import CirclesIcon from '@/icons/circles.svg'
import PlantIcon from '@/icons/plant.svg'
import TargetIcon from '@/icons/target.svg'
import { formatNumber } from '@/lib/utils'
import { agreementsApi } from '@/services/agreements/api'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { type ReactNode, useState } from 'react'
import { useWatch } from 'react-hook-form'
import { useExchange } from '../../_components/exchange-provider'
import { ProposalAside } from './proposal-aside'
import {
  changedTerms,
  computedValue,
  prefillValues,
  proposalSchema,
  toTerms,
  type ProposalValues,
} from './terms'

const RATES = ['1', '2', '3', '4', '5']

const cardClass =
  'flex flex-col gap-5 rounded-panel border-3 border-ink bg-surface px-[30px] pt-7 pb-8 shadow-[6px_6px_0] shadow-ink max-[760px]:px-[18px] max-[760px]:pt-[22px] max-[760px]:pb-[26px]'
const gridClass = 'grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-x-3.5'
const fieldClass = 'py-3 px-4 text-[16px] font-medium'

function Card({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <section className={cardClass}>
      <h2 className="flex items-center gap-3.5 font-display text-[24px]/[1.3]">
        <Image src={icon} alt="" className="size-[34px] shrink-0" />
        {title}
      </h2>
      {children}
    </section>
  )
}

function ValueStrip({ vat }: { vat: boolean }) {
  const t = useTranslations('agreements.proposal')
  const tm = useTranslations('messages')
  const locale = useLocale()
  const { hours, hourlyRate } = useWatch() as ProposalValues
  const value = computedValue({ hours, hourlyRate }) ?? 0

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 rounded-[18px] border-3 border-ink bg-gold px-6 py-[18px] shadow-[5px_5px_0] shadow-ink">
      <div className="flex flex-col gap-1">
        <span id="proposal-value-label" className="font-display text-[20px]">
          {t('valueLabel')}
        </span>
        <span className="font-body text-[15px] text-ink/75">
          {t('calc', {
            hours: formatNumber(Number(hours) || 0, { locale }),
            rate: formatNumber(Number(hourlyRate) || 0, { locale }),
          })}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <output
            aria-labelledby="proposal-value-label"
            className="min-w-16 text-center font-display text-[40px]/[1.2]"
          >
            {formatNumber(value, { locale })}
          </output>
          <span className="font-body text-[18px] font-bold">{tm('shahamham')}</span>
        </div>
        {vat && <span className="font-body text-[15px] text-ink/75">{t('vat')}</span>}
      </div>
    </div>
  )
}

export function ProposalForm({ editing }: { editing: boolean }) {
  const { id, agreement, summary, exchange, reload } = useExchange()
  const t = useTranslations('agreements')
  const tp = useTranslations('agreements.proposal')
  const tm = useTranslations('messages')
  const locale = useLocale()
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)

  if (!agreement) return null

  const terms = agreement.terms
  const isMaterial = (exchange?.kind ?? summary?.exchangeType) === 'material_resource'
  const backHref = `/exchange/${id}/agreement`
  const row = (field: string) => tm(`agreement.rows.${field}`)

  const handleSubmit = async (data: ProposalValues) => {
    if (submitting) return
    const changed = changedTerms(toTerms(data, isMaterial), terms)
    if (Object.keys(changed).length === 0) {
      toast.add({ title: tm('errors.NO_CHANGES') })
      return
    }

    const ref = { version: agreement.version, revision: agreement.amendmentRevision }
    setSubmitting(true)
    try {
      if (editing) {
        await agreementsApi.editProposal(id, {
          ...ref,
          reason: data.reason || undefined,
          terms: changed,
        })
      } else {
        await agreementsApi.propose(id, { ...ref, reason: data.reason, terms: changed })
      }
      reload()
      router.push(backHref)
      router.refresh()
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'status' in err && err.status === 409) {
        reload()
        toast.add({ title: tm('errors.generic') })
      } else if (err && typeof err === 'object' && 'code' in err && typeof err.code === 'string') {
        toast.add({ title: tm(`errors.${err.code}`) })
      } else {
        toast.add({ title: tm('errors.generic') })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const textarea = (
    name: keyof ProposalValues,
    label: string,
    max = 5000,
    placeholder?: string,
  ) => (
    <Form.Control name={name} label={label} labelFor={`proposal-${name}`}>
      {(field) => (
        <Textarea
          {...field}
          id={`proposal-${name}`}
          rows={3}
          maxLength={max}
          placeholder={placeholder}
          className={`min-h-[110px] ${fieldClass}`}
        />
      )}
    </Form.Control>
  )

  const input = (name: keyof ProposalValues, label: string, numeric = false) => (
    <Form.Control name={name} label={label} labelFor={`proposal-${name}`}>
      {(field) => (
        <Input
          {...field}
          id={`proposal-${name}`}
          type={numeric ? 'number' : 'text'}
          inputMode={numeric ? 'numeric' : undefined}
          min={numeric ? 0 : undefined}
          step={numeric ? 1 : undefined}
          maxLength={numeric ? undefined : 200}
          className={fieldClass}
        />
      )}
    </Form.Control>
  )

  const date = (name: 'startDate' | 'endDate') => (
    <Form.Control name={name} label={row(name)} labelFor={`proposal-${name}`}>
      {(field) => (
        <DatePicker
          id={`proposal-${name}`}
          value={field.value}
          onChange={field.onChange}
          captionLayout="dropdown"
          placeholder={row(name)}
        />
      )}
    </Form.Control>
  )

  return (
    <Form
      resolver={zodResolver(proposalSchema(t))}
      defaultValues={prefillValues(agreement, editing)}
      onSubmit={handleSubmit}
    >
      <div className="flex flex-wrap items-start gap-x-[26px] gap-y-6">
        <div className="flex min-w-[min(100%,280px)] flex-[3_1_540px] flex-col gap-[26px]">
          <Card icon={TargetIcon} title={tp('why.title')}>
            <p className="-mt-3 font-body text-[17px] text-soft">{tp('why.hint')}</p>
            {textarea('reason', t('dialog.reason'), 2000, t('dialog.reasonPlaceholder'))}
          </Card>

          <Card icon={CirclesIcon} title={tp('terms.title')}>
            {textarea('deliverables', row('deliverables'))}
            <div className={gridClass}>
              {input('quantity', row('quantity'))}
              {input('duration', row('duration'))}
              {date('startDate')}
              {date('endDate')}
            </div>
            {textarea('conditions', row('conditions'))}
          </Card>

          {isMaterial && (
            <Card icon={PlantIcon} title={tp('material.title')}>
              <div className={gridClass}>
                {input('materialSupervisionHours', row('materialSupervisionHours'), true)}
                {input('materialSupervisionShahamham', row('materialSupervisionShahamham'), true)}
              </div>
              {textarea('materialConditions', row('materialConditions'))}
            </Card>
          )}

          <Card icon={BalanceIcon} title={tp('pricing.title')}>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-x-3.5">
              {input('hours', row('hours'), true)}
              <Form.Control name="hourlyRate" label={tp('rateLabel')}>
                {(field) => (
                  <ToggleGroup
                    aria-label={tp('rateLabel')}
                    value={field.value ? [field.value] : []}
                    onValueChange={(v) => v[0] && field.onChange(v[0])}
                    shape="square"
                    spacing={2}
                  >
                    {RATES.map((rate) => (
                      <ToggleGroupItem
                        key={rate}
                        value={rate}
                        size="icon"
                        className="size-13 font-body text-[21px]"
                      >
                        {formatNumber(Number(rate), { locale })}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                )}
              </Form.Control>
            </div>

            <ValueStrip vat={Boolean(terms.hasExternalVat14Percent)} />

            {terms.cashDepositEgp != null && (
              <div className="opacity-60">
                <span className="mb-[7px] block font-display text-[18px]">
                  {tm('agreement.rows.cashDeposit')}
                </span>
                <p className="font-body text-[15px] font-medium text-soft">
                  {terms.cashDepositEgp} EGP
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-3.5 border-t-3 border-dashed border-ink pt-6">
              <Button
                type="submit"
                variant="primary"
                shape="round"
                effect="3d"
                disabled={submitting}
                className="min-h-13 flex-[1_1_260px] text-[19px] font-extrabold"
              >
                {t('dialog.send')}
              </Button>
              <Link
                href={backHref}
                className={buttonVariants({
                  variant: 'outline',
                  shape: 'round',
                  effect: 'flat',
                  className: 'min-h-13 px-[30px] text-[17px]',
                })}
              >
                {t('dialog.cancel')}
              </Link>
            </div>
          </Card>
        </div>

        <ProposalAside current={terms} isMaterial={isMaterial} />
      </div>
    </Form>
  )
}
