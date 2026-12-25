'use client'

import { Form } from '@/components/Form'
import { UsernameField } from '@/components/UsernameField'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Link, useRouter } from '@/i18n/navigation'
import { authApi } from '@/services/auth'
import { ApiError } from '@/services/http'
import {
  createMemberInvitationSchema,
  splitInviteeName,
  type MemberInvitationValues,
} from '@/types/schemas/invitation-schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from 'cn'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import {
  InviteBanner,
  isUnavailableSubmission,
  LockedEmail,
  suggestUsername,
  TermsField,
  type ValidPreview,
} from '../_components/invite-fields'

export function MemberForm({ token, preview }: { token: string; preview: ValidPreview }) {
  const t = useTranslations('inviteSignup')
  const router = useRouter()
  const [submitError, setSubmitError] = useState<string>()
  const [submitting, setSubmitting] = useState(false)
  const names = splitInviteeName(preview.invitee.fullName)
  const suggestedUsername = suggestUsername(preview.invitee.email)
  const schema = useMemo(
    () =>
      createMemberInvitationSchema({
        required: t('required'),
        nameMax: t('nameMax'),
        passwordMin: t('passwordMin'),
        passwordMax: t('passwordMax'),
        passwordMismatch: t('passwordMismatch'),
        consentRequired: t('consentRequired'),
        usernameInvalid: t('usernameInvalid'),
      }),
    [t],
  )

  const submit = async (values: MemberInvitationValues) => {
    setSubmitError(undefined)
    setSubmitting(true)
    try {
      await authApi.acceptInvitation({
        token,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username || undefined,
      })
      router.replace('/login')
    } catch (error) {
      const accountExists = error instanceof ApiError && error.status === 409
      setSubmitError(t(accountExists ? 'existingAccount' : 'submitFailed'))
      // The page re-checks the invitation and replaces this form when it is no longer usable.
      if (isUnavailableSubmission(error)) router.refresh()
    } finally {
      setSubmitting(false)
    }
  }

  const organizationName = preview.organization?.name ?? ''

  return (
    <div className="relative w-full max-w-[470px]">
      <Card className="max-[520px]:px-5 max-[520px]:py-[26px]">
        <InviteBanner initial={organizationName.charAt(0)}>
          {t.rich('memberInvite', {
            organization: organizationName,
            strong: (chunks) => (
              <strong className="font-display text-[19px] font-normal">{chunks}</strong>
            ),
          })}
        </InviteBanner>
        <CardHeader>
          <CardTitle>{t('memberTitle')}</CardTitle>
          <CardDescription>{t('memberDescription')}</CardDescription>
        </CardHeader>
        <Form<MemberInvitationValues>
          resolver={zodResolver(schema)}
          defaultValues={{
            ...names,
            username: suggestedUsername,
            password: '',
            confirmPassword: '',
            acceptTerms: false,
          }}
          onSubmit={submit}
        >
          <CardContent>
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Form.Control name="firstName" label={t('firstName')} labelFor="member-first-name">
                {(field, state) => (
                  <Input
                    id="member-first-name"
                    autoComplete="given-name"
                    aria-invalid={state.invalid}
                    {...field}
                  />
                )}
              </Form.Control>
              <Form.Control name="lastName" label={t('lastName')} labelFor="member-last-name">
                {(field, state) => (
                  <Input
                    id="member-last-name"
                    autoComplete="family-name"
                    aria-invalid={state.invalid}
                    {...field}
                  />
                )}
              </Form.Control>
            </div>
            <LockedEmail email={preview.invitee.email} />
            <Form.Control name="username" label="">
              {(field) => (
                <UsernameField
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  label={t('username')}
                  placeholder={t('usernamePlaceholder')}
                  hintText={t('usernameHint')}
                  availableText={t('usernameAvailable')}
                  takenText={t('usernameTaken')}
                  inputId="member-username"
                />
              )}
            </Form.Control>
            <Form.Control name="password" label={t('password')} labelFor="member-password">
              {(field, state) => (
                <Input
                  id="member-password"
                  type="password"
                  dir="ltr"
                  placeholder={t('passwordPlaceholder')}
                  autoComplete="new-password"
                  aria-invalid={state.invalid}
                  {...field}
                />
              )}
            </Form.Control>
            <Form.Control
              name="confirmPassword"
              label={t('confirmPassword')}
              labelFor="member-confirm-password"
            >
              {(field, state) => (
                <Input
                  id="member-confirm-password"
                  type="password"
                  dir="ltr"
                  placeholder={t('confirmPasswordPlaceholder')}
                  autoComplete="new-password"
                  aria-invalid={state.invalid}
                  {...field}
                />
              )}
            </Form.Control>
            <Form.Control
              name="acceptTerms"
              label=""
              className="mt-1.5 mb-1 [&_[data-slot=field-label]]:hidden"
            >
              {(field) => <TermsField field={field} />}
            </Form.Control>
            {submitError && (
              <p role="alert" className="mb-4 font-body text-sm font-bold text-red-dark">
                {submitError}
              </p>
            )}
          </CardContent>
          <CardFooter className="mt-3.5 flex flex-col">
            <Button type="submit" className="w-full" loading={submitting}>
              {t('memberSubmit')}
            </Button>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: 'link', effect: 'flat' }),
                'mt-5 rounded-none border-b-[2.5px] border-red pb-px text-[15.5px]',
              )}
            >
              {t('login')}
            </Link>
          </CardFooter>
        </Form>
      </Card>
    </div>
  )
}
