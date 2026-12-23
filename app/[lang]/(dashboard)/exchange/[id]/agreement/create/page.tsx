'use client'

import { Form } from '@/components/Form'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from '@/i18n/navigation'
import { agreementsApi } from '@/services/agreements/api'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { z } from 'zod'
import { useExchange } from '../../layout'

const fieldClass = 'py-3 px-4 text-[15.5px] font-medium'
const duoClass = 'grid grid-cols-2 gap-3.5 max-[620px]:grid-cols-1'

function agreementSchema(t: (key: string) => string) {
  return z
    .object({
      deliverables: z.string().min(1, t('validation.deliverablesRequired')),
      quantity: z.string(),
      duration: z.string(),
      startDate: z.string(),
      endDate: z.string(),
      value: z.string().min(1, t('validation.valueRequired')),
      specialTerms: z.string(),
    })
    .superRefine((data, ctx) => {
      const num = Number(data.value)
      if (data.value && (isNaN(num) || num <= 0)) {
        ctx.addIssue({ code: 'custom', path: ['value'], message: t('validation.valuePositive') })
      }
      if (data.startDate && data.endDate && data.startDate >= data.endDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['endDate'],
          message: t('validation.endAfterStart'),
        })
      }
    })
}

type AgreementValues = z.infer<ReturnType<typeof agreementSchema>>

export default function CreateAgreementPage() {
  const { id } = useExchange()
  const t = useTranslations('messages.contractForm')
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)

  const back = () => router.push(`/exchange/${id}/agreement`)

  const handleSubmit = async (data: AgreementValues) => {
    if (!id || submitting) return
    setSubmitting(true)
    try {
      await agreementsApi.propose(id, {
        version: 0,
        revision: 0,
        reason: '',
        terms: {
          deliverables: data.deliverables || undefined,
          quantity: data.quantity || undefined,
          duration: data.duration || undefined,
          startDate: data.startDate || undefined,
          endDate: data.endDate || undefined,
          shahamhamValue: Number(data.value) || undefined,
          conditions: data.specialTerms || undefined,
        },
      })
      router.push(`/exchange/${id}/agreement`)
    } catch {
      // keep form open
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && back()}>
      <DialogContent
        className="sm:w-[min(760px,94vw)] px-[30px] pt-8 pb-7"
        overlayClassName="bg-[rgba(26,23,20,0.55)]"
        closeLabel={t('close')}
      >
        <DialogTitle className="text-[31px] leading-[1.25]">{t('title')}</DialogTitle>
        <DialogDescription className="mb-[22px] text-[16px]">{t('subtitle')}</DialogDescription>

        <Form
          resolver={zodResolver(agreementSchema(t))}
          defaultValues={{
            deliverables: '',
            quantity: '',
            duration: '',
            startDate: '',
            endDate: '',
            value: '٥٥',
            specialTerms: '',
          }}
          onSubmit={handleSubmit}
        >
          <Form.Control name="deliverables" label={t('fields.deliverables')}>
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                placeholder={t('placeholders.deliverables')}
                className={`min-h-0 ${fieldClass}`}
              />
            )}
          </Form.Control>

          <div className={duoClass}>
            <Form.Control name="quantity" label={t('fields.quantity')}>
              {(field) => (
                <Input
                  {...field}
                  type="text"
                  placeholder={t('placeholders.quantity')}
                  className={fieldClass}
                />
              )}
            </Form.Control>
            <Form.Control name="duration" label={t('fields.duration')}>
              {(field) => (
                <Input
                  {...field}
                  type="text"
                  placeholder={t('placeholders.duration')}
                  className={fieldClass}
                />
              )}
            </Form.Control>
          </div>

          <div className={duoClass}>
            <Form.Control name="startDate" label={t('fields.startDate')}>
              {(field) => (
                <Input
                  {...field}
                  type="text"
                  placeholder={t('placeholders.startDate')}
                  className={fieldClass}
                />
              )}
            </Form.Control>
            <Form.Control name="endDate" label={t('fields.endDate')}>
              {(field) => (
                <Input
                  {...field}
                  type="text"
                  placeholder={t('placeholders.endDate')}
                  className={fieldClass}
                />
              )}
            </Form.Control>
          </div>

          <Form.Control name="value" label={t('fields.value')}>
            {(field) => (
              <>
                <Input {...field} type="text" className={fieldClass} />
                <div className="mt-1.5 flex items-start gap-3 rounded-card border-[2.5px] border-ink bg-paper px-4 py-[13px]">
                  <b className="shrink-0 font-display text-[16px]">{t('vat.label')}</b>
                  <p className="font-body text-[14.5px]/[1.8] font-medium text-soft">
                    {t('vat.text')}
                  </p>
                </div>
              </>
            )}
          </Form.Control>

          <Form.Control
            name="specialTerms"
            label={`${t('fields.specialTerms')} ${t('fields.specialTermsOptional')}`}
          >
            {(field) => (
              <Textarea
                {...field}
                rows={2}
                placeholder={t('placeholders.specialTerms')}
                className={`min-h-0 ${fieldClass}`}
              />
            )}
          </Form.Control>

          <div className="mt-[22px] flex flex-wrap gap-3 border-t-[3px] border-dashed border-ink pt-[18px]">
            <Button
              type="submit"
              variant="primary"
              shape="round"
              effect="3d"
              className="font-extrabold"
              disabled={submitting}
            >
              {t('actions.send')}
            </Button>
            <Button type="button" variant="outline" shape="round" effect="flat" onClick={back}>
              {t('actions.saveDraft')}
            </Button>
            <Button type="button" variant="outline" shape="round" effect="flat" onClick={back}>
              {t('actions.cancel')}
            </Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
