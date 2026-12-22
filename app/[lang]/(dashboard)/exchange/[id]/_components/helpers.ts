import { formatDate } from '@/lib/utils/date-time'
import { formatNumber } from '@/lib/utils'
import type { AmendmentField } from '@/services/agreements/types'

export function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot + 1).toUpperCase() : 'FILE'
}

export function fileSize(bytes: number | null): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const DATE_FIELDS: AmendmentField[] = ['startDate', 'endDate']
const NUMBER_FIELDS: AmendmentField[] = [
  'hours',
  'hourlyRate',
  'shahamhamValue',
  'materialSupervisionHours',
  'materialSupervisionShahamham',
  'cashDepositEgp' as AmendmentField,
]
const SHAHAMHAM_FIELDS: AmendmentField[] = ['shahamhamValue', 'materialSupervisionShahamham']

export function formatTermValue(
  field: string,
  value: unknown,
  locale: string,
  shahamhamSuffix: string,
): string {
  if (value == null) return '—'
  if (typeof value === 'boolean') return value ? '✓' : '✗'
  if (DATE_FIELDS.includes(field as AmendmentField) && typeof value === 'string') {
    return formatDate(value, { locale }) || String(value)
  }
  if (NUMBER_FIELDS.includes(field as AmendmentField) && typeof value === 'number') {
    const formatted = formatNumber(value, { locale })
    if (SHAHAMHAM_FIELDS.includes(field as AmendmentField)) {
      return `${formatted} ${shahamhamSuffix}`
    }
    return formatted
  }
  return String(value)
}
