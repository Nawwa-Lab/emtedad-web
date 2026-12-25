import { describe, expect, it } from 'vitest'

import { calendarDaysBetween } from './formatter'
import { formatDate, formatRelativeTime, formatTime, fromISODate, toISODate } from './date-time'

const now = new Date('2026-10-29T12:00:00.000Z')

describe('formatDate', () => {
  it('uses Arabic digits and month names for Arabic locales', () => {
    expect(formatDate('2026-09-29T12:00:00.000Z', { locale: 'ar' })).toBe('٢٩ سبتمبر ٢٠٢٦')
  })

  it('formats English dates and returns an empty string for invalid values', () => {
    expect(formatDate('2026-09-29T12:00:00.000Z', { locale: 'en' })).toBe('September 29, 2026')
    expect(formatDate('not-a-date', { locale: 'en' })).toBe('')
  })
})

describe('formatTime', () => {
  it('formats localized times and handles invalid values', () => {
    expect(formatTime('2026-10-29T11:05:00.000Z', { locale: 'en', timeZone: 'UTC' })).toBe(
      '11:05 AM',
    )
    expect(formatTime('not-a-date', { locale: 'ar' })).toBe('')
  })
})

describe('formatRelativeTime', () => {
  it('formats minutes and hours in Egyptian Arabic', () => {
    expect(formatRelativeTime('2026-10-29T11:59:30.000Z', { locale: 'ar', now })).toBe('الآن')
    expect(formatRelativeTime('2026-10-29T11:45:00.000Z', { locale: 'ar', now })).toBe(
      'من ١٥ دقيقة',
    )
    expect(formatRelativeTime('2026-10-29T11:00:00.000Z', { locale: 'ar', now })).toBe('من ساعة')
    expect(formatRelativeTime('2026-10-29T10:00:00.000Z', { locale: 'ar', now })).toBe('من ساعتين')
    expect(formatRelativeTime('2026-10-29T07:00:00.000Z', { locale: 'ar', now })).toBe('من ٥ ساعات')
  })

  it('formats English minutes and hours', () => {
    expect(formatRelativeTime('2026-10-29T11:59:30.000Z', { locale: 'en', now })).toBe('now')
    expect(formatRelativeTime('2026-10-29T11:45:00.000Z', { locale: 'en', now })).toBe(
      '15 minutes ago',
    )
    expect(formatRelativeTime('2026-10-29T10:00:00.000Z', { locale: 'en', now })).toBe(
      '2 hours ago',
    )
  })

  it('delegates older timestamps to the shared relative date formatter', () => {
    expect(formatRelativeTime('2026-10-28T12:00:00.000Z', { locale: 'ar', now })).toBe('إمبارح')
    expect(formatRelativeTime('2026-10-28T12:00:00.000Z', { locale: 'en', now })).toBe('yesterday')
    expect(formatRelativeTime('not-a-date', { locale: 'ar', now })).toBe('')
  })
})

describe('ISO date form helpers', () => {
  it('round-trips a local calendar day without a timezone shift', () => {
    const date = fromISODate('2026-02-09')
    expect(date).toBeInstanceOf(Date)
    expect(date?.getFullYear()).toBe(2026)
    expect(date?.getMonth()).toBe(1)
    expect(date?.getDate()).toBe(9)
    expect(toISODate(date!)).toBe('2026-02-09')
  })

  it('pads single-digit months and days', () => {
    expect(toISODate(new Date(2026, 0, 3))).toBe('2026-01-03')
  })

  it('returns undefined for empty or invalid input', () => {
    expect(fromISODate(undefined)).toBeUndefined()
    expect(fromISODate('')).toBeUndefined()
    expect(fromISODate('2026-13-40')).toBeUndefined()
  })
})

describe('Egypt time', () => {
  // 22:30 UTC on 1 March is already 2 March in Cairo.
  const lateEvening = '2026-03-01T22:30:00.000Z'

  it('shows the Egyptian calendar day around midnight', () => {
    expect(formatDate(lateEvening, { locale: 'en' })).toBe('March 2, 2026')
    expect(calendarDaysBetween(lateEvening, '2026-03-02T10:00:00.000Z')).toBe(0)
    expect(calendarDaysBetween('2026-03-01T21:30:00.000Z', lateEvening)).toBe(1)
  })

  it('keeps form dates on the chosen calendar day', () => {
    const chosen = fromISODate('2026-03-02')!
    expect(formatDate(chosen, { locale: 'en', timeZone: undefined })).toBe('March 2, 2026')
  })
})
