'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Link } from '@/i18n/navigation'
import type { InvitationPreview } from '@/services/auth'
import { ApiError } from '@/services/http'
import { useTranslations } from 'next-intl'

export type ValidPreview = Extract<InvitationPreview, { valid: true }>

export function isUnavailableSubmission(error: unknown) {
  return error instanceof ApiError && error.status === 400 && /invitation/i.test(error.message)
}

export function suggestUsername(email: string) {
  return email
    .split('@')[0]
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '')
}

export function InviteBanner({
  children,
  initial,
}: {
  children: React.ReactNode
  initial: string
}) {
  return (
    <div className="mb-6 flex items-center gap-3.5 rounded-card border-[2.5px] border-ink bg-gold px-4 py-3.5 shadow-[4px_4px_0] shadow-ink">
      <span
        className="grid size-[46px] shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-surface font-display text-[20px]/[1] text-ink"
        aria-hidden="true"
      >
        {initial}
      </span>
      <p className="font-body text-[15.5px]/[1.75] font-bold">{children}</p>
    </div>
  )
}

export function LockedEmail({ email }: { email: string }) {
  const t = useTranslations('inviteSignup')

  return (
    <Field>
      <FieldLabel htmlFor="invitation-email">{t('email')}</FieldLabel>
      <Input
        id="invitation-email"
        type="email"
        value={email}
        readOnly
        aria-readonly="true"
        dir="ltr"
        className="border-dashed bg-paper-dark text-soft"
      />
      <FieldDescription>{t('emailNote')}</FieldDescription>
    </Field>
  )
}

export function TermsField({
  field,
  organization = false,
}: {
  field: { value: boolean; onChange: (value: boolean) => void; onBlur: () => void }
  organization?: boolean
}) {
  const t = useTranslations('inviteSignup')

  return (
    <div className="flex items-start gap-3">
      <Checkbox
        id="invitation-terms"
        checked={field.value}
        onCheckedChange={field.onChange}
        onBlur={field.onBlur}
      />
      <label htmlFor="invitation-terms" className="font-body text-[15px]/[1.8] font-semibold">
        {organization ? (
          <>
            {t('termsBefore')}
            <Link href="/#papers" className="border-b-2 border-red font-extrabold text-red">
              {t('termsLink')}
            </Link>
            {t('termsAfterOrganization')}
          </>
        ) : (
          t.rich('memberTerms', {
            conditions: (chunks) => (
              <Link href="/#papers" className="border-b-2 border-red font-extrabold text-red">
                {chunks}
              </Link>
            ),
            charter: (chunks) => (
              <Link href="/#papers" className="border-b-2 border-red font-extrabold text-red">
                {chunks}
              </Link>
            ),
          })
        )}
      </label>
    </div>
  )
}
