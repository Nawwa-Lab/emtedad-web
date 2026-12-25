'use client'

import { Form } from '@/components/Form'
import { Button } from '@/components/ui/button'
import { CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/toast'
import { useUser } from '@/contexts/UserContext'
import { useRouter } from '@/i18n/navigation'
import { useLoginMutation } from '@/services/auth'
import { createLoginSchema, type LoginFormValues } from '@/types/schemas/login-schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useEffect, useMemo, type ReactNode } from 'react'

export function LoginForm({ children }: { children: ReactNode }) {
  const t = useTranslations('login')
  const router = useRouter()
  const login = useLoginMutation()
  const { user } = useUser()

  useEffect(() => {
    if (user) router.replace('/context-selection')
  }, [router, user])

  const schema = useMemo(
    () =>
      createLoginSchema({
        emailRequired: t('emailRequired'),
        emailInvalid: t('emailInvalid'),
        passwordRequired: t('passwordRequired'),
      }),
    [t],
  )

  const onSubmit = (data: LoginFormValues) => {
    login.mutate(data, {
      onSuccess: () => {
        router.replace('/context-selection')
      },
      onError: () => toast.add({ title: t('loginFailed'), type: 'error', priority: 'high' }),
    })
  }

  return (
    <Form<LoginFormValues>
      resolver={zodResolver(schema)}
      defaultValues={{ email: '', password: '' }}
      onSubmit={onSubmit}
    >
      <CardContent>
        <Form.Control name="email" label={t('emailLabel')} labelFor="email">
          {(field, fieldState) => (
            <Input
              id="email"
              type="email"
              placeholder="name@example.org"
              autoComplete="email"
              aria-invalid={fieldState.invalid}
              {...field}
            />
          )}
        </Form.Control>
        <Form.Control name="password" label={t('passwordLabel')} labelFor="password">
          {(field, fieldState) => (
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              aria-invalid={fieldState.invalid}
              {...field}
            />
          )}
        </Form.Control>
      </CardContent>
      <CardFooter className="flex flex-col gap-4.5">
        <Button type="submit" className="w-full mt-2" loading={login.isPending}>
          {t('submit')}
        </Button>
        {children}
      </CardFooter>
    </Form>
  )
}
