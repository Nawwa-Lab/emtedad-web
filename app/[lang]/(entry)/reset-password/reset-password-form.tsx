'use client'

import { Form } from '@/components/Form'
import { Button } from '@/components/ui/button'
import { CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useRouter } from '@/i18n/navigation'
import { useResetPasswordMutation } from '@/services/auth'
import { ApiError } from '@/services/http'
import {
  createResetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/types/schemas/password-recovery-schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useMemo, useState, type ReactNode } from 'react'

export function ResetPasswordForm({ token, children }: { token: string; children: ReactNode }) {
  const t = useTranslations('resetPassword')
  const router = useRouter()
  const resetPassword = useResetPasswordMutation()
  const [submitError, setSubmitError] = useState<string>()
  const schema = useMemo(
    () =>
      createResetPasswordSchema({
        passwordRequired: t('passwordRequired'),
        passwordMin: t('passwordMin'),
        passwordMax: t('passwordMax'),
        confirmPasswordRequired: t('confirmPasswordRequired'),
        passwordMismatch: t('passwordMismatch'),
      }),
    [t],
  )

  const onSubmit = async (data: ResetPasswordFormValues) => {
    setSubmitError(undefined)
    try {
      await resetPassword.mutateAsync({ token, newPassword: data.password })
      router.replace('/login')
    } catch (error) {
      setSubmitError(t('resetFailed'))
      // The page re-checks the token and replaces this form when the link is no longer usable.
      if (error instanceof ApiError && error.status === 400 && /reset token/i.test(error.message)) {
        router.refresh()
      }
    }
  }

  return (
    <Form<ResetPasswordFormValues>
      resolver={zodResolver(schema)}
      defaultValues={{ password: '', confirmPassword: '' }}
      onSubmit={onSubmit}
    >
      <CardContent>
        <Form.Control name="password" label={t('passwordLabel')} labelFor="password">
          {(field, fieldState) => (
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={fieldState.invalid}
              {...field}
            />
          )}
        </Form.Control>
        <Form.Control
          name="confirmPassword"
          label={t('passwordConfirmLabel')}
          labelFor="confirm-password"
        >
          {(field, fieldState) => (
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={fieldState.invalid}
              {...field}
            />
          )}
        </Form.Control>
        {submitError && (
          <p role="alert" className="mb-4 font-body text-sm font-bold text-red-dark">
            {submitError}
          </p>
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-4.5">
        <Button type="submit" className="mt-2 w-full" loading={resetPassword.isPending}>
          {t('submit')}
        </Button>
        {children}
      </CardFooter>
    </Form>
  )
}
