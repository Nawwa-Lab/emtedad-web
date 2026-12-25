'use client'

import { formatTime } from '@/lib/utils'
import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from 'cn'
import { ClockIcon } from 'lucide-react'
import { useLocale } from 'next-intl'
import * as React from 'react'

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

type TimePickerProps = {
  value?: string
  onChange?: (value: string) => void
  onBlur?: () => void
  id?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  'aria-invalid'?: boolean
}

function TimePicker({
  value,
  onChange,
  onBlur,
  id,
  placeholder,
  disabled,
  className,
  ...props
}: TimePickerProps) {
  const locale = useLocale()
  const [open, setOpen] = React.useState(false)
  const selected = toDate(value)
  const label = selected ? formatTime(selected, { locale, timeZone: undefined }) : placeholder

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
        <span className={cn('flex-1 text-start', !selected && 'text-soft')}>{label}</span>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner sideOffset={6} className="isolate z-50">
          <PopoverPrimitive.Popup
            data-slot="time-picker-content"
            className="z-50 rounded-field border-[2.5px] border-ink bg-paper p-4 shadow-[4px_4px_0] shadow-ink data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
          >
            <input
              type="time"
              dir="ltr"
              value={value ?? ''}
              onChange={(event) => onChange?.(event.target.value)}
              aria-label={placeholder}
              className={inputClassName}
            />
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { TimePicker }
