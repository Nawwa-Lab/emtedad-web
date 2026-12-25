import { DEFAULT_LOCALE } from '@/types/constants'

import { DISPLAY_TIME_ZONE, formatNumber, formatRelativeDate } from './formatter'

type DateInput = Date | string | number

type DateFormatOptions = Intl.DateTimeFormatOptions & { locale?: string }

type RelativeTimeOptions = { locale?: string; now?: Date }

const MINUTE_IN_MS = 60_000
const HOUR_IN_MS = 3_600_000
const DAY_IN_MS = 86_400_000

const resolveIntlLocale = (locale: string): string => (locale.startsWith('ar') ? 'ar-EG' : 'en-US')

/**
 * Parses a `YYYY-MM-DD` form value into a local `Date` at midnight.
 *
 * Parsing at local midnight (not UTC) keeps the selected calendar day stable
 * regardless of timezone. Returns `undefined` for empty or invalid input.
 */
export function fromISODate(value?: string): Date | undefined {
  if (!value) return undefined
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? undefined : date
}

/** Formats a `Date` as a local `YYYY-MM-DD` string for form values. */
export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

const toValidDate = (value: DateInput): Date | null => {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * Formats a date value for the active UI locale.
 *
 * Uses `ar-EG` for Arabic locales (Arabic numerals and month names) and `en-US`
 * otherwise. Uses Egypt time; pass `timeZone: undefined` for local calendar dates from
 * {@link fromISODate}. Returns an empty string for invalid dates.
 *
 * @param value - The date to format, as a `Date`, ISO string, or timestamp.
 * @param options - Intl date options plus an optional `locale` override.
 * @returns The localized date string, or `''` when the value is invalid.
 */
export function formatDate(
  value: DateInput,
  { locale = DEFAULT_LOCALE, ...options }: DateFormatOptions = {},
): string {
  const date = toValidDate(value)
  if (!date) return ''

  return new Intl.DateTimeFormat(resolveIntlLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: DISPLAY_TIME_ZONE,
    ...options,
  }).format(date)
}

/**
 * Formats a time value for the active UI locale.
 *
 * Defaults to a 12-hour clock with hour and minute, matching message timestamps.
 * Uses Egypt time; pass `timeZone: undefined` for local form values.
 * Returns an empty string for invalid dates.
 *
 * @param value - The time to format, as a `Date`, ISO string, or timestamp.
 * @param options - Intl date options plus an optional `locale` override.
 * @returns The localized time string, or `''` when the value is invalid.
 */
export function formatTime(
  value: DateInput,
  { locale = DEFAULT_LOCALE, ...options }: DateFormatOptions = {},
): string {
  const date = toValidDate(value)
  if (!date) return ''

  return new Intl.DateTimeFormat(resolveIntlLocale(locale), {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: DISPLAY_TIME_ZONE,
    ...options,
  }).format(date)
}

/**
 * Formats a timestamp as a short relative label for conversation lists.
 *
 * Shows minutes/hours for recent messages (for example `2 hours ago` or
 * `من ساعتين`), then falls back to {@link formatRelativeDate} for days, weeks,
 * months, and years. Returns an empty string for invalid dates.
 *
 * @param value - The timestamp to format, as a `Date`, ISO string, or timestamp.
 * @param options - Locale override and reference `now` (defaults to the current time).
 * @returns The localized relative label, or `''` when the value is invalid.
 */
export function formatRelativeTime(
  value: DateInput,
  { locale = DEFAULT_LOCALE, now = new Date() }: RelativeTimeOptions = {},
): string {
  const date = toValidDate(value)
  if (!date) return ''

  const diffMs = now.getTime() - date.getTime()
  if (diffMs < MINUTE_IN_MS) return locale.startsWith('ar') ? 'الآن' : 'now'

  if (diffMs < HOUR_IN_MS) {
    const minutes = Math.floor(diffMs / MINUTE_IN_MS)
    if (!locale.startsWith('ar')) {
      return new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' }).format(-minutes, 'minute')
    }
    return minutes === 1 ? 'من دقيقة' : `من ${formatNumber(minutes, { locale })} دقيقة`
  }

  if (diffMs < DAY_IN_MS) {
    const hours = Math.floor(diffMs / HOUR_IN_MS)
    if (!locale.startsWith('ar')) {
      return new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' }).format(-hours, 'hour')
    }
    if (hours === 1) return 'من ساعة'
    if (hours === 2) return 'من ساعتين'
    return `من ${formatNumber(hours, { locale })} ساعات`
  }

  return formatRelativeDate(date, { locale, now })
}
