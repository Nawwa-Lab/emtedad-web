'use client'

import { cn } from 'cn'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon } from 'lucide-react'
import { DayPicker, type DayPickerProps } from 'react-day-picker'

// Localized, dependency-light formatters: react-day-picker's date-fns locales are
// avoided by formatting caption, dropdowns, weekday abbreviations and day numbers
// through Intl, so Arabic locales render Arabic-Indic digits and short names.
function formatters(locale: string): DayPickerProps['formatters'] {
  const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, options).format(date)
  return {
    formatCaption: (date) => format(date, { month: 'long', year: 'numeric' }),
    formatMonthDropdown: (date) => format(date, { month: 'long' }),
    formatYearDropdown: (date) => format(date, { year: 'numeric' }),
    formatWeekdayName: (date) => format(date, { weekday: 'short' }),
    formatDay: (date) => format(date, { day: 'numeric' }),
  }
}

function Calendar({
  className,
  classNames,
  intlLocale = 'en',
  ...props
}: DayPickerProps & { intlLocale?: string }) {
  return (
    <DayPicker
      navLayout="around"
      formatters={formatters(intlLocale)}
      className={cn('p-3 font-body text-ink', className)}
      classNames={{
        months: 'relative flex flex-col gap-4',
        month: 'relative flex flex-col gap-3',
        month_caption: 'flex h-10 items-center justify-center',
        caption_label: 'inline-flex items-center gap-1 font-display text-lg',
        dropdowns: 'flex items-center justify-center gap-2',
        dropdown_root:
          'relative inline-flex items-center rounded-field border-2 border-ink bg-paper px-3 py-1 hover:bg-gold',
        dropdown: 'absolute inset-0 cursor-pointer opacity-0',
        button_previous:
          'absolute start-1 top-0.5 z-10 grid size-9 place-items-center rounded-full border-2 border-ink text-ink hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40',
        button_next:
          'absolute end-1 top-0.5 z-10 grid size-9 place-items-center rounded-full border-2 border-ink text-ink hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40',
        month_grid: 'w-full border-collapse',
        weekdays: '',
        weekday: 'size-10 pb-1 text-sm font-semibold text-soft',
        week: '',
        day: 'p-0 text-center',
        day_button:
          'mx-auto grid size-10 place-items-center rounded-full font-semibold outline-none hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-1 aria-disabled:pointer-events-none aria-disabled:opacity-40',
        selected: '[&>button]:bg-red [&>button]:text-surface [&>button:hover]:bg-red',
        today: '[&:not(.rdp-selected)>button]:border-2 [&:not(.rdp-selected)>button]:border-ink',
        outside: 'text-soft opacity-50',
        disabled: 'opacity-40',
        hidden: 'invisible',
        range_start: '[&>button]:rounded-e-none [&>button]:bg-red [&>button]:text-surface',
        range_end: '[&>button]:rounded-s-none [&>button]:bg-red [&>button]:text-surface',
        range_middle:
          'bg-gold/40 [&>button]:rounded-none [&>button]:bg-transparent [&>button]:text-ink [&>button:hover]:bg-gold',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: chevronClassName }) => {
          const Icon =
            orientation === 'left'
              ? ChevronLeftIcon
              : orientation === 'right'
                ? ChevronRightIcon
                : orientation === 'up'
                  ? ChevronUpIcon
                  : ChevronDownIcon
          return <Icon className={cn('size-4', chevronClassName)} />
        },
      }}
      {...props}
    />
  )
}

export { Calendar }
