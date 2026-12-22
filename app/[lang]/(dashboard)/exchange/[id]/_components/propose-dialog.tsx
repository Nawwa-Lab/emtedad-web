'use client'

import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import { agreementsApi } from '@/services/agreements/api'
import { AMENDMENT_FIELDS, type AgreementTerms } from '@/services/agreements/types'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { useExchange } from '../layout'

const fieldClass = 'py-3 px-4 text-[15.5px] font-medium'
const labelClass = 'mb-[7px] block font-display text-[18px]'

const DATE_FIELDS = new Set(['startDate', 'endDate'])
const NUM_FIELDS: Record<string, number> = {
  hours: 1,
  hourlyRate: 0,
  shahamhamValue: 0,
  materialSupervisionHours: 1,
  materialSupervisionShahamham: 0,
}
const TEXTAREA_FIELDS: Record<string, number> = {
  deliverables: 5000,
  conditions: 5000,
  materialConditions: 5000,
}
const TEXT_MAX: Record<string, number> = { quantity: 200, duration: 200 }

function isoDatePart(val: unknown): string {
  if (!val || typeof val !== 'string') return ''
  return val.slice(0, 10)
}

function toISODateTime(dateStr: string): string {
  return `${dateStr}T00:00:00Z`
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'propose' | 'edit'
}

export function ProposeDialog({ open, onOpenChange, mode }: Props) {
  const { id, agreement, summary, reload, exchange } = useExchange()
  const t = useTranslations('messages.contractForm')
  const ta = useTranslations('agreements')
  const te = useTranslations('messages')
  const [submitting, setSubmitting] = useState(false)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  const terms = agreement?.terms
  const amendment = agreement?.amendment
  const kind = exchange?.kind ?? summary?.exchangeType
  const isMaterial = kind === 'material_resource'

  const prefill = (field: string): string => {
    if (mode === 'edit' && amendment?.changes) {
      const change = amendment.changes[field as keyof typeof amendment.changes]
      if (change)
        return DATE_FIELDS.has(field) ? isoDatePart(change.after) : String(change.after ?? '')
    }
    const val = terms?.[field as keyof AgreementTerms]
    if (val == null) return ''
    return DATE_FIELDS.has(field) ? isoDatePart(val) : String(val)
  }

  const initDates = () => {
    if (!startDate) setStartDate(prefill('startDate'))
    if (!endDate) setEndDate(prefill('endDate'))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!id || !agreement || submitting) return

    const form = new FormData(e.currentTarget)
    const reason = ((form.get('reason') as string) || '').trim()
    if (!reason) {
      toast.add({ title: te('errors.generic') })
      return
    }
    const changed: Partial<AgreementTerms> = {}

    for (const field of AMENDMENT_FIELDS) {
      if (!isMaterial && field.startsWith('material')) continue
      const current = terms?.[field as keyof AgreementTerms]

      if (DATE_FIELDS.has(field)) {
        const raw = field === 'startDate' ? startDate : endDate
        const newVal = raw ? toISODateTime(raw) : undefined
        const currentStr = current ? String(current) : undefined
        if (newVal !== currentStr) {
          ;(changed as Record<string, unknown>)[field] = newVal
        }
        continue
      }

      const raw = form.get(field) as string | null
      if (raw == null) continue
      const isNum = field in NUM_FIELDS
      const newVal = isNum ? (raw ? Number(raw) : undefined) : raw || undefined
      if (newVal !== current) {
        ;(changed as Record<string, unknown>)[field] = newVal
      }
    }

    if (Object.keys(changed).length === 0) {
      toast.add({ title: te('errors.NO_CHANGES') })
      return
    }

    setSubmitting(true)
    const ref = { version: agreement.version, revision: agreement.amendmentRevision }

    try {
      if (mode === 'edit') {
        await agreementsApi.editProposal(id, {
          ...ref,
          reason: reason || undefined,
          terms: changed,
        })
      } else {
        await agreementsApi.propose(id, { ...ref, reason, terms: changed })
      }
      reload()
      onOpenChange(false)
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'status' in err && err.status === 409) {
        reload()
        toast.add({ title: te('errors.generic') })
      } else if (err && typeof err === 'object' && 'code' in err && typeof err.code === 'string') {
        toast.add({ title: te(`errors.${(err as { code: string }).code}`) })
      } else {
        toast.add({ title: te('errors.generic') })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const fields = AMENDMENT_FIELDS.filter((f) => {
    if (!isMaterial && f.startsWith('material')) return false
    return true
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:w-[min(760px,94vw)] px-[30px] pb-7 pt-8"
        overlayClassName="bg-[rgba(26,23,20,0.55)]"
        closeLabel={ta('dialog.close')}
      >
        <DialogTitle className="text-[31px] leading-[1.25]">
          {mode === 'edit' ? ta('pending.editAction') : t('title')}
        </DialogTitle>
        <DialogDescription className="mb-[22px] text-[16px]">
          {ta('dialog.description')}
        </DialogDescription>

        <form ref={formRef} onSubmit={(e) => void handleSubmit(e)} onFocus={initDates}>
          <div className="mb-4">
            <label htmlFor="reason" className={labelClass}>
              {ta('dialog.reason')}
            </label>
            <Textarea
              id="reason"
              name="reason"
              rows={2}
              required
              maxLength={2000}
              placeholder={ta('dialog.reasonPlaceholder')}
              className={`min-h-0 ${fieldClass}`}
              defaultValue={mode === 'edit' ? (amendment?.reason ?? '') : ''}
            />
          </div>

          {fields.map((field) => {
            if (DATE_FIELDS.has(field)) {
              const val = field === 'startDate' ? startDate : endDate
              const setVal = field === 'startDate' ? setStartDate : setEndDate
              const minDate =
                field === 'endDate' && startDate ? new Date(`${startDate}T00:00:00`) : undefined
              return (
                <div key={field} className="mb-4">
                  <label className={labelClass}>{te(`agreement.rows.${field}`)}</label>
                  <DatePicker
                    id={field}
                    value={val || prefill(field)}
                    onChange={setVal}
                    captionLayout="dropdown"
                    startMonth={minDate}
                    placeholder={te(`agreement.rows.${field}`)}
                  />
                </div>
              )
            }

            const isNum = field in NUM_FIELDS
            const isTextarea = field in TEXTAREA_FIELDS

            return (
              <div key={field} className="mb-4">
                <label htmlFor={field} className={labelClass}>
                  {te(`agreement.rows.${field}`)}
                </label>
                {isTextarea ? (
                  <Textarea
                    id={field}
                    name={field}
                    rows={2}
                    maxLength={TEXTAREA_FIELDS[field]}
                    className={`min-h-0 ${fieldClass}`}
                    defaultValue={prefill(field)}
                  />
                ) : (
                  <Input
                    id={field}
                    name={field}
                    type={isNum ? 'number' : 'text'}
                    min={isNum ? NUM_FIELDS[field] : undefined}
                    step={isNum ? 1 : undefined}
                    maxLength={TEXT_MAX[field]}
                    className={fieldClass}
                    defaultValue={prefill(field)}
                  />
                )}
              </div>
            )
          })}

          {terms?.cashDepositEgp != null && (
            <div className="mb-4 opacity-60">
              <span className={labelClass}>{te('agreement.rows.cashDeposit')}</span>
              <p className="font-body text-[15px] font-medium text-soft">
                {terms.cashDepositEgp} EGP
              </p>
            </div>
          )}

          {terms?.hasExternalVat14Percent && (
            <div className="mb-4 flex items-start gap-3 rounded-card border-[2.5px] border-ink bg-paper px-4 py-[13px]">
              <b className="shrink-0 font-display text-[16px]">{t('vat.label')}</b>
              <p className="font-body text-[14.5px]/[1.8] font-medium text-soft">{t('vat.text')}</p>
            </div>
          )}

          <div className="mt-[22px] flex flex-wrap gap-3 border-t-[3px] border-dashed border-ink pt-[18px]">
            <Button
              type="submit"
              variant="primary"
              shape="round"
              effect="3d"
              className="font-extrabold"
              disabled={submitting}
            >
              {ta('dialog.send')}
            </Button>
            <Button
              type="button"
              variant="outline"
              shape="round"
              effect="flat"
              onClick={() => onOpenChange(false)}
            >
              {ta('dialog.cancel')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
