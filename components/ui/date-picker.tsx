'use client'

import { formatDate, fromISODate, toISODate } from '@/lib/utils'
import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from 'cn'
import { CalendarIcon } from 'lucide-react'
import { useLocale } from 'next-intl'
import dynamic from 'next/dynamic'
import * as React from 'react'

// Loaded when a picker first opens; the placeholder keeps the popup at its final size.
const Calendar = dynamic(() => import('./calendar').then((module) => module.Calendar), {
  ssr: false,
  loading: () => <div className="h-79 w-80.5" />,
})

export type DateRange = { from?: string; to?: string }

const triggerClassName =
  'flex w-full items-center gap-2 border-[2.5px] border-ink rounded-field bg-paper py-3.5 px-4.5 font-body font-semibold text-[17px] text-ink outline-none focus-visible:outline focus-visible:outline-auto aria-expanded:outline aria-expanded:outline-auto disabled:border-dashed disabled:cursor-not-allowed disabled:text-soft disabled:bg-paper-dark aria-invalid:border-red group-data-[invalid=true]/field:border-red-dark'

const popupClassName =
  'z-50 rounded-field border-[2.5px] border-ink bg-paper shadow-[4px_4px_0] shadow-ink data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0'

function PopoverCalendar({ children }: { children: React.ReactNode }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner sideOffset={6} className="isolate z-50">
        <PopoverPrimitive.Popup data-slot="date-picker-content" className={popupClassName}>
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

type SingleProps = {
  value?: string
  onChange?: (value: string) => void
  onBlur?: () => void
  id?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  'aria-invalid'?: boolean
  /** Header navigation: 'label' (default arrows) or dropdowns for fast year/month jumps. */
  captionLayout?: 'label' | 'dropdown' | 'dropdown-months' | 'dropdown-years'
  startMonth?: Date
  endMonth?: Date
}

function DatePicker({
  value,
  onChange,
  onBlur,
  id,
  placeholder,
  disabled,
  className,
  captionLayout,
  startMonth,
  endMonth,
  ...props
}: SingleProps) {
  const locale = useLocale()
  const dir = locale === 'ar' ? 'rtl' : 'ltr'
  const [open, setOpen] = React.useState(false)
  const selected = fromISODate(value)
  const label = selected ? formatDate(selected, { locale, timeZone: undefined }) : placeholder

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) onBlur?.()
      }}
    >
      <PopoverPrimitive.Trigger
        id={id}
        disabled={disabled}
        aria-invalid={props['aria-invalid']}
        className={cn(triggerClassName, className)}
      >
        <CalendarIcon className="size-5 shrink-0 text-soft" />
        <span className={cn('flex-1 text-start', !selected && 'text-soft')}>{label}</span>
      </PopoverPrimitive.Trigger>
      <PopoverCalendar>
        <Calendar
          mode="single"
          intlLocale={locale}
          dir={dir}
          autoFocus
          captionLayout={captionLayout}
          startMonth={startMonth}
          endMonth={endMonth}
          selected={selected}
          defaultMonth={selected}
          onSelect={(date) => {
            onChange?.(date ? toISODate(date) : '')
            setOpen(false)
          }}
        />
      </PopoverCalendar>
    </PopoverPrimitive.Root>
  )
}

type RangeProps = {
  value?: DateRange
  onChange?: (value: DateRange) => void
  onBlur?: () => void
  id?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  'aria-invalid'?: boolean
}

function DateRangePicker({
  value,
  onChange,
  onBlur,
  id,
  placeholder,
  disabled,
  className,
  ...props
}: RangeProps) {
  const locale = useLocale()
  const dir = locale === 'ar' ? 'rtl' : 'ltr'
  const [open, setOpen] = React.useState(false)
  const from = fromISODate(value?.from)
  const to = fromISODate(value?.to)
  const label = from
    ? [from, to]
        .flatMap((date) => (date ? formatDate(date, { locale, timeZone: undefined }) : []))
        .join(' – ')
    : placeholder

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) onBlur?.()
      }}
    >
      <PopoverPrimitive.Trigger
        id={id}
        disabled={disabled}
        aria-invalid={props['aria-invalid']}
        className={cn(triggerClassName, className)}
      >
        <CalendarIcon className="size-5 shrink-0 text-soft" />
        <span className={cn('flex-1 text-start', !from && 'text-soft')}>{label}</span>
      </PopoverPrimitive.Trigger>
      <PopoverCalendar>
        <Calendar
          mode="range"
          intlLocale={locale}
          dir={dir}
          autoFocus
          selected={from ? { from, to } : undefined}
          defaultMonth={from}
          onSelect={(range) => {
            onChange?.({
              from: range?.from ? toISODate(range.from) : undefined,
              to: range?.to ? toISODate(range.to) : undefined,
            })
            if (range?.from && range?.to) setOpen(false)
          }}
        />
      </PopoverCalendar>
    </PopoverPrimitive.Root>
  )
}

export { DatePicker, DateRangePicker }
