'use client'

import { Input } from '@/components/ui/input'
import { useState, type KeyboardEvent } from 'react'

export function AreasInput({
  value,
  onChange,
  placeholder,
  removeLabel,
}: {
  value: string[]
  onChange: (value: string[]) => void
  placeholder: string
  removeLabel: (area: string) => string
}) {
  const [draft, setDraft] = useState('')

  const add = () => {
    const area = draft.trim()
    if (!area || value.includes(area)) return
    onChange([...value, area])
    setDraft('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    add()
  }

  return (
    <>
      <Input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={placeholder}
      />
      {value.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {value.map((area) => (
            <span
              key={area}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-gold px-3 py-1 text-sm font-bold"
            >
              {area}
              <button
                type="button"
                onClick={() => onChange(value.filter((item) => item !== area))}
                aria-label={removeLabel(area)}
                className="cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </>
  )
}
