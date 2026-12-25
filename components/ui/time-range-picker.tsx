'use client'

import { formatTime } from '@/lib/utils'
import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from 'cn'
import { ClockIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import * as React from 'react'

export type TimeRange = { from?: string; to?: string }

const triggerClassName =
  'flex w-full items-center gap-2 border-[2.5px] border-ink rounded-field bg-paper py-3.5 px-4.5 font-body font-semibold text-[17px] text-ink outline-none focus-visible:outline focus-visible:outline-auto aria-expanded:outline aria-expanded:outline-auto disabled:border-dashed disabled:cursor-not-allowed disabled:text-soft disabled:bg-paper-dark aria-invalid:border-red group-data-[invalid=true]/field:border-red-dark'

const inputClassName =
  'w-full rounded-field border-[2.5px] border-ink bg-paper px-3 py-2 font-body font-semibold text-[16px] text-ink outline-none focus-visible:outline focus-visible:outline-auto group-data-[invalid=true]/field:border-red-dark'

const toDate = (value?: string): Date | undefined => {
  if (!value) return undefined
  const [hour, minute] = value.split(':').map(Number)
  if (Number.isNaN(hour) || Number.isNaN(minute)) return undefined
  return new Date(2000, 0, 1, hour, minute)
}

type TimeRangePickerProps = {
  value?: TimeRange
  onChange?: (value: TimeRange) => void
  onBlur?: () => void
  id?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  'aria-invalid'?: boolean
}

function TimeRangePicker({
  value,
  onChange,
  onBlur,
  id,
  placeholder,
  disabled,
  className,
  ...props
}: TimeRangePickerProps) {
  const locale = useLocale()
  const t = useTranslations('global')
  const [open, setOpen] = React.useState(false)

  const fromDate = toDate(value?.from)
  const toDateValue = toDate(value?.to)
  const fromLabel = fromDate ? formatTime(fromDate, { locale, timeZone: undefined }) : ''
  const toLabel = toDateValue ? formatTime(toDateValue, { locale, timeZone: undefined }) : ''
  const label = fromLabel ? `${fromLabel}${toLabel ? ` — ${toLabel}` : ''}` : placeholder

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
        <ClockIcon className="size-5 shrink-0 text-soft" />
        <span className={cn('flex-1 text-start', !fromLabel && 'text-soft')}>{label}</span>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner sideOffset={6} className="isolate z-50">
          <PopoverPrimitive.Popup
            data-slot="time-range-picker-content"
            className="z-50 rounded-field border-[2.5px] border-ink bg-paper p-4 shadow-[4px_4px_0] shadow-ink data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
          >
            <div className="flex flex-col gap-3">
              <label className="block">
                <span className="mb-1.5 block font-body text-[14px] font-bold text-soft">
                  {t('fromTime')}
                </span>
                <input
                  type="time"
                  dir="ltr"
                  value={value?.from ?? ''}
                  onChange={(event) => onChange?.({ ...value, from: event.target.value })}
                  className={inputClassName}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-body text-[14px] font-bold text-soft">
                  {t('toTime')}
                </span>
                <input
                  type="time"
                  dir="ltr"
                  value={value?.to ?? ''}
                  onChange={(event) => onChange?.({ ...value, to: event.target.value })}
                  className={inputClassName}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-4 w-full cursor-pointer rounded-full border-[2.5px] border-ink bg-ink px-4.5 py-2 font-body text-[14.5px] font-extrabold text-surface transition-colors hover:bg-gold hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue"
            >
              {t('done')}
            </button>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { TimeRangePicker }
