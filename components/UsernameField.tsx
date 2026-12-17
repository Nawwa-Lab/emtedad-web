'use client'

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authApi } from '@/services/auth'
import { Loader2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

export function UsernameField({
  value,
  onChange,
  onBlur,
  currentUsername,
  label,
  placeholder,
  hintText,
  availableText,
  takenText,
  inputId = 'username-field',
}: {
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  currentUsername?: string | null
  label: string
  placeholder: string
  hintText?: string
  availableText: string
  takenText: string
  inputId?: string
}) {
  const [status, setStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle')
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const controllerRef = useRef<AbortController>(undefined)

  const check = useCallback(
    (username: string) => {
      controllerRef.current?.abort()
      clearTimeout(timerRef.current)
      if (!username || username.length < 3) {
        setStatus('idle')
        return
      }
      if (currentUsername && username === currentUsername) {
        setStatus('available')
        return
      }
      setStatus('checking')
      timerRef.current = setTimeout(async () => {
        const controller = new AbortController()
        controllerRef.current = controller
        try {
          const result = await authApi.validateUsername(username)
          if (!controller.signal.aborted) {
            setStatus(result.available ? 'available' : 'taken')
          }
        } catch {
          if (!controller.signal.aborted) setStatus('idle')
        }
      }, 500)
    },
    [currentUsername],
  )

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current)
      controllerRef.current?.abort()
    }
  }, [])

  return (
    <Field>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <div className="relative">
        <Input
          id={inputId}
          value={value}
          onChange={(e) => {
            const v = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '')
            onChange(v)
            check(v)
          }}
          onBlur={onBlur}
          placeholder={placeholder}
          className="pe-10"
        />
        {status === 'checking' && (
          <Loader2 className="absolute end-3 top-1/2 -translate-y-1/2 size-5 animate-spin text-soft" />
        )}
        {status === 'available' && (
          <span className="absolute end-3 top-1/2 -translate-y-1/2 text-green-600">✓</span>
        )}
        {status === 'taken' && (
          <span className="absolute end-3 top-1/2 -translate-y-1/2 text-red">✗</span>
        )}
      </div>
      {status === 'available' && (
        <FieldDescription className="text-green-600">{availableText}</FieldDescription>
      )}
      {status === 'taken' && <FieldDescription className="text-red">{takenText}</FieldDescription>}
      {status === 'idle' && value.length === 0 && hintText && (
        <FieldDescription>{hintText}</FieldDescription>
      )}
    </Field>
  )
}
