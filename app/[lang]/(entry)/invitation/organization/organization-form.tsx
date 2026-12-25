'use client'

import { AreasInput } from '@/components/AreasInput'
import { Form } from '@/components/Form'
import { UsernameField } from '@/components/UsernameField'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from '@/i18n/navigation'
import { authApi } from '@/services/auth'
import {
  createOrganizationInvitationSchema,
  splitInviteeName,
  type OrganizationInvitationValues,
} from '@/types/schemas/invitation-schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { StateCard } from '../../_components/state-card'
import {
  InviteBanner,
  isUnavailableSubmission,
  LockedEmail,
  suggestUsername,
  TermsField,
  type ValidPreview,
} from '../_components/invite-fields'

function optional(value: string) {
  return value.trim() || undefined
}

export function OrganizationForm({ token, preview }: { token: string; preview: ValidPreview }) {
  const t = useTranslations('inviteSignup')
  const tGlobal = useTranslations('global')
  const router = useRouter()
  const [submitError, setSubmitError] = useState<string>()
  const [isComplete, setIsComplete] = useState(false)
  const names = splitInviteeName(preview.invitee.fullName)
  const suggestedUsername = suggestUsername(preview.invitee.email)
  const schema = useMemo(
    () =>
      createOrganizationInvitationSchema({
        required: t('required'),
        nameMax: t('nameMax'),
        passwordMin: t('passwordMin'),
        passwordMax: t('passwordMax'),
        passwordMismatch: t('passwordMismatch'),
        consentRequired: t('consentRequired'),
        legalNameMax: t('legalNameMax'),
        usernameInvalid: t('usernameInvalid'),
      }),
    [t],
  )
  const steps = useMemo(
    () => [
      {
        id: 'organization',
        title: t('organizationStep'),
        fields: [
          'legalName',
          'description',
          'mission',
          'areasOfWork',
          'country',
          'city',
          'foundationDate',
          'websiteUrl',
        ] as Array<keyof OrganizationInvitationValues>,
      },
      {
        id: 'account',
        title: t('accountStep'),
        fields: [
          'firstName',
          'lastName',
          'username',
          'password',
          'confirmPassword',
          'acceptTerms',
        ] as Array<keyof OrganizationInvitationValues>,
      },
    ],
    [t],
  )

  const submit = async (values: OrganizationInvitationValues) => {
    setSubmitError(undefined)
    try {
      await authApi.registerOrganization({
        inviteToken: token,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username || undefined,
        legalName: values.legalName,
        mission: optional(values.mission),
        description: optional(values.description),
        websiteUrl: optional(values.websiteUrl),
        country: optional(values.country),
        city: optional(values.city),
        foundationDate: optional(values.foundationDate),
        areasOfWork: values.areasOfWork.length ? values.areasOfWork : undefined,
      })
      setIsComplete(true)
    } catch (error) {
      setSubmitError(t('submitFailed'))
      // The page re-checks the invitation and replaces this form when it is no longer usable.
      if (isUnavailableSubmission(error)) router.refresh()
    }
  }

  if (isComplete) {
    return (
      <StateCard
        title={t('organizationSuccessTitle')}
        description={t('organizationSuccessDescription')}
      />
    )
  }

  return (
    <div className="relative w-[min(720px,94vw)]">
      <Card>
        <InviteBanner initial={t('platformInitial')}>{t('organizationInvite')}</InviteBanner>
        <Form<OrganizationInvitationValues>
          resolver={zodResolver(schema)}
          variant="multi-step"
          steps={steps}
          defaultValues={{
            ...names,
            username: suggestedUsername,
            password: '',
            confirmPassword: '',
            acceptTerms: false,
            legalName: '',
            mission: '',
            description: '',
            websiteUrl: '',
            country: '',
            city: '',
            foundationDate: '',
            areasOfWork: [],
          }}
          onSubmit={submit}
        >
          <Form.Step id="organization">
            <Form.Progress />
            <CardHeader>
              <CardTitle>{t('organizationTitle')}</CardTitle>
              <CardDescription>{t('organizationDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <h2 className="mb-4 font-display text-xl">{t('identitySection')}</h2>
              <Form.Control name="legalName" label={t('legalName')} labelFor="legal-name">
                {(field, state) => (
                  <Input id="legal-name" aria-invalid={state.invalid} {...field} />
                )}
              </Form.Control>
              <Form.Control name="description" label={t('description')} labelFor="description">
                {(field, state) => (
                  <Input id="description" aria-invalid={state.invalid} {...field} />
                )}
              </Form.Control>
              <Form.Control name="mission" label={t('mission')} labelFor="mission">
                {(field, state) => (
                  <Textarea id="mission" aria-invalid={state.invalid} {...field} />
                )}
              </Form.Control>
              <h2 className="mb-4 mt-7 font-display text-xl">{t('areasSection')}</h2>
              <Form.Control name="areasOfWork" label={t('areas')}>
                {(field) => (
                  <AreasInput
                    value={field.value}
                    onChange={field.onChange}
                    placeholder={t('areasPlaceholder')}
                    removeLabel={(area) => t('removeArea', { area })}
                  />
                )}
              </Form.Control>
              <h2 className="mb-4 mt-7 font-display text-xl">{t('contactSection')}</h2>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <Form.Control name="city" label={t('city')} labelFor="city">
                  {(field, state) => <Input id="city" aria-invalid={state.invalid} {...field} />}
                </Form.Control>
                <Form.Control name="country" label={t('country')} labelFor="country">
                  {(field, state) => <Input id="country" aria-invalid={state.invalid} {...field} />}
                </Form.Control>
                <Form.Control
                  name="foundationDate"
                  label={t('foundationDate')}
                  labelFor="foundation-date"
                >
                  {(field, state) => (
                    <DatePicker
                      id="foundation-date"
                      placeholder={tGlobal('pickDate')}
                      captionLayout="dropdown"
                      startMonth={new Date(1900, 0)}
                      endMonth={new Date()}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-invalid={state.invalid}
                    />
                  )}
                </Form.Control>
                <Form.Control name="websiteUrl" label={t('website')} labelFor="website">
                  {(field, state) => (
                    <Input
                      id="website"
                      type="url"
                      dir="ltr"
                      aria-invalid={state.invalid}
                      {...field}
                    />
                  )}
                </Form.Control>
              </div>
            </CardContent>
            <CardFooter>
              <Form.Next className="w-full">{t('organizationNext')}</Form.Next>
            </CardFooter>
          </Form.Step>
          <Form.Step id="account">
            <Form.Progress />
            <CardHeader>
              <CardTitle>{t('accountTitle')}</CardTitle>
              <CardDescription>{t('accountDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <Form.Control name="firstName" label={t('firstName')} labelFor="org-first-name">
                  {(field, state) => (
                    <Input
                      id="org-first-name"
                      autoComplete="given-name"
                      aria-invalid={state.invalid}
                      {...field}
                    />
                  )}
                </Form.Control>
                <Form.Control name="lastName" label={t('lastName')} labelFor="org-last-name">
                  {(field, state) => (
                    <Input
                      id="org-last-name"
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
                    inputId="org-username"
                  />
                )}
              </Form.Control>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <Form.Control name="password" label={t('password')} labelFor="org-password">
                  {(field, state) => (
                    <Input
                      id="org-password"
                      type="password"
                      autoComplete="new-password"
                      aria-invalid={state.invalid}
                      {...field}
                    />
                  )}
                </Form.Control>
                <Form.Control
                  name="confirmPassword"
                  label={t('confirmPassword')}
                  labelFor="org-confirm-password"
                >
                  {(field, state) => (
                    <Input
                      id="org-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      aria-invalid={state.invalid}
                      {...field}
                    />
                  )}
                </Form.Control>
              </div>
              <Form.Control name="acceptTerms" label="" className="mt-5">
                {(field) => <TermsField field={field} organization />}
              </Form.Control>
              {submitError && (
                <p role="alert" className="mb-4 font-body text-sm font-bold text-red-dark">
                  {submitError}
                </p>
              )}
            </CardContent>
            <CardFooter className="flex flex-wrap gap-3">
              <Form.Next>{t('organizationSubmit')}</Form.Next>
              <Form.Back>{t('back')}</Form.Back>
            </CardFooter>
          </Form.Step>
        </Form>
      </Card>
    </div>
  )
}
