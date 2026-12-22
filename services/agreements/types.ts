import type { ExchangeSummary } from '@/services/exchanges/types'

export type AgreementTerms = {
  deliverables?: string | null
  quantity?: string | null
  hours?: number | null
  hourlyRate?: number | null
  duration?: string | null
  startDate?: string | null
  endDate?: string | null
  shahamhamValue?: number | null
  materialSupervisionHours?: number | null
  materialSupervisionShahamham?: number | null
  conditions?: string | null
  materialConditions?: string | null
  cashDepositEgp?: number | null
  hasExternalVat14Percent?: boolean
}

export type AmendmentField =
  | 'deliverables'
  | 'quantity'
  | 'hours'
  | 'hourlyRate'
  | 'duration'
  | 'startDate'
  | 'endDate'
  | 'shahamhamValue'
  | 'materialSupervisionHours'
  | 'materialSupervisionShahamham'
  | 'conditions'
  | 'materialConditions'

export const AMENDMENT_FIELDS: AmendmentField[] = [
  'deliverables',
  'quantity',
  'hours',
  'hourlyRate',
  'duration',
  'startDate',
  'endDate',
  'shahamhamValue',
  'materialSupervisionHours',
  'materialSupervisionShahamham',
  'conditions',
  'materialConditions',
]

export type AgreementAmendment = {
  authorId: string
  authorSide: 'provider' | 'recipient'
  reason: string
  createdAt: string
  status: 'pending' | 'applied' | 'rejected'
  changes: Partial<Record<AmendmentField, { before: unknown; after: unknown }>>
  decisions: Partial<Record<AmendmentField, 'accept' | 'reject'>> | null
  decidedBy: string | null
  decidedAt: string | null
}

export type AgreementVersion = {
  agreementId: string
  version: number
  createdAt: string
  terms: AgreementTerms
  amendmentRevision: number
  amendment: AgreementAmendment | null
}

export type AgreementDetail = {
  exchange: ExchangeSummary
  agreement: AgreementVersion & { missingRequiredFields: string[] }
}

export type VersionRef = { version: number; revision: number }

export type ProposeInput = VersionRef & {
  reason: string
  terms: Partial<AgreementTerms>
}

export type EditProposalInput = VersionRef & {
  reason?: string
  terms?: Partial<AgreementTerms>
}

export type WithdrawInput = VersionRef & {
  fields?: AmendmentField[]
}

export type DecisionsInput = VersionRef & {
  decisions: Partial<Record<AmendmentField, 'accept' | 'reject'>>
}
