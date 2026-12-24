import type { AgreementTerms, AgreementVersion, AmendmentField } from '@/services/agreements/types'
import { z } from 'zod'

const FORM_FIELDS = [
  'deliverables',
  'quantity',
  'hours',
  'hourlyRate',
  'duration',
  'startDate',
  'endDate',
  'materialSupervisionHours',
  'materialSupervisionShahamham',
  'conditions',
  'materialConditions',
] as const satisfies readonly AmendmentField[]

type FormField = (typeof FORM_FIELDS)[number]

const DATE_FIELDS = new Set<string>(['startDate', 'endDate'])
const NUM_FIELDS = new Set<string>([
  'hours',
  'hourlyRate',
  'materialSupervisionHours',
  'materialSupervisionShahamham',
])

export const SUMMARY_FIELDS: AmendmentField[] = [
  'deliverables',
  'quantity',
  'hours',
  'hourlyRate',
  'duration',
  'startDate',
  'endDate',
  'conditions',
  'shahamhamValue',
]
export const MATERIAL_SUMMARY_FIELDS: AmendmentField[] = [
  'materialSupervisionHours',
  'materialSupervisionShahamham',
  'materialConditions',
]

export function proposalSchema(t: (key: string) => string) {
  return z
    .object({
      reason: z.string().min(1, t('dialog.validation.reasonRequired')),
      ...(Object.fromEntries(FORM_FIELDS.map((f) => [f, z.string()])) as Record<
        FormField,
        z.ZodString
      >),
    })
    .superRefine((data, ctx) => {
      if (data.startDate && data.endDate && data.startDate >= data.endDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['endDate'],
          message: t('dialog.validation.endAfterStart'),
        })
      }
    })
}

export type ProposalValues = z.infer<ReturnType<typeof proposalSchema>>

type Agreement = AgreementVersion & { missingRequiredFields: string[] }

const datePart = (val: unknown) => (typeof val === 'string' ? val.slice(0, 10) : '')

export function prefillValues(agreement: Agreement, editing: boolean): ProposalValues {
  const changes = editing ? agreement.amendment?.changes : undefined
  const read = (field: FormField) => {
    const change = changes?.[field as keyof typeof changes]
    const val = change ? change.after : agreement.terms?.[field as keyof AgreementTerms]
    if (val == null) return ''
    return DATE_FIELDS.has(field) ? datePart(val) : String(val)
  }
  return {
    reason: editing ? (agreement.amendment?.reason ?? '') : '',
    ...(Object.fromEntries(FORM_FIELDS.map((f) => [f, read(f)])) as Record<FormField, string>),
  }
}

export function computedValue(values: Pick<ProposalValues, 'hours' | 'hourlyRate'>) {
  const hours = Number(values.hours)
  const rate = Number(values.hourlyRate)
  return hours > 0 && rate > 0 ? hours * rate : null
}

/** The form's values as agreement terms: numbers, ISO dates, null for empty. */
export function toTerms(values: ProposalValues, isMaterial: boolean): Partial<AgreementTerms> {
  const terms: Record<string, unknown> = {}
  for (const field of FORM_FIELDS) {
    if (!isMaterial && field.startsWith('material')) continue
    const raw = values[field].trim()
    if (!raw) terms[field] = null
    else if (DATE_FIELDS.has(field)) terms[field] = `${raw}T00:00:00Z`
    else if (NUM_FIELDS.has(field)) terms[field] = Number(raw)
    else terms[field] = raw
  }
  terms.shahamhamValue = computedValue(values)
  return terms as Partial<AgreementTerms>
}

function same(field: string, a: unknown, b: unknown) {
  if (DATE_FIELDS.has(field)) return datePart(a) === datePart(b)
  return (a ?? null) === (b ?? null)
}

/** Only the terms that differ from the agreement in force. */
export function changedTerms(next: Partial<AgreementTerms>, current: AgreementTerms | undefined) {
  const changed: Partial<AgreementTerms> = {}
  for (const [field, value] of Object.entries(next)) {
    // a value the form can't compute (missing hours or rate) keeps the current one
    if (field === 'shahamhamValue' && value == null) continue
    if (!same(field, value, current?.[field as keyof AgreementTerms])) {
      ;(changed as Record<string, unknown>)[field] = value
    }
  }
  return changed
}
