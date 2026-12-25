'use client'

import { Form } from '@/components/Form'
import { Button } from '@/components/ui/button'
import {
  RadioGroup,
  RadioGroupItem,
  RadioGroupItemDescription,
  RadioGroupItemIcon,
  RadioGroupItemTitle,
} from '@/components/ui/radio-group'
import { toast } from '@/components/ui/toast'
import type { ActiveContext } from '@/contexts/UserContext'
import { useRouter } from '@/i18n/navigation'
import CommunityIcon from '@/icons/circles.svg'
import OrgIcon from '@/icons/gate.svg'
import TargetIcon from '@/icons/target.svg'
import { isPathAllowedInContext } from '@/lib/utils/context'
import { useContextSwitchMutation } from '@/services/auth'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { Controller } from 'react-hook-form'
import { z } from 'zod'

const contextSelectionSchema = z.object({
  context: z.enum(['org', 'community']),
})

type ContextSelectionFormValues = z.infer<typeof contextSelectionSchema>

export function ContextSelectionForm({
  activeContext,
  returnTo,
}: {
  activeContext: ActiveContext
  returnTo: string | null
}) {
  const t = useTranslations('contextSelection')
  const router = useRouter()
  const contextSwitch = useContextSwitchMutation()

  const onSubmit = ({ context }: ContextSelectionFormValues) => {
    contextSwitch.mutate(
      { context },
      {
        onSuccess: ({ context }) => {
          const nextContext = context ?? activeContext
          router.replace(returnTo && isPathAllowedInContext(returnTo, nextContext) ? returnTo : '/')
        },
        onError: () => toast.add({ title: t('switchFailed'), type: 'error', priority: 'high' }),
      },
    )
  }

  return (
    <Form<ContextSelectionFormValues>
      resolver={zodResolver(contextSelectionSchema)}
      defaultValues={{ context: activeContext }}
      onSubmit={onSubmit}
    >
      <Controller
        name="context"
        render={({ field }) => (
          <>
            <RadioGroup
              value={field.value ?? ''}
              onValueChange={field.onChange}
              aria-label={t('selectionLabel')}
            >
              <RadioGroupItem value="org" aria-label={t('orgTitle')}>
                <RadioGroupItemIcon>
                  <Image src={OrgIcon} alt="" className="size-full" />
                </RadioGroupItemIcon>
                <RadioGroupItemTitle>{t('orgTitle')}</RadioGroupItemTitle>
                <RadioGroupItemDescription>{t('orgDesc')}</RadioGroupItemDescription>
              </RadioGroupItem>

              <RadioGroupItem value="community" aria-label={t('pubTitle')}>
                <RadioGroupItemIcon>
                  <Image src={CommunityIcon} alt="" className="size-full" />
                </RadioGroupItemIcon>
                <RadioGroupItemTitle>{t('pubTitle')}</RadioGroupItemTitle>
                <RadioGroupItemDescription>{t('pubDesc')}</RadioGroupItemDescription>
              </RadioGroupItem>
            </RadioGroup>

            <div className="mt-5.5 flex items-center gap-3 rounded-panel border-[2.5px] border-ink bg-surface px-5 py-4 text-start shadow-ink shadow-[4px_4px_0]">
              <Image src={TargetIcon} alt="" className="size-10 shrink-0" />
              <p className="font-body text-[15px]/[1.85] font-semibold text-ink">
                <strong className="font-display text-[17px] font-normal">{t('noteTitle')}</strong>{' '}
                {t('noteDescription')}
              </p>
            </div>

            <Button
              type="submit"
              className="mt-6 min-w-55"
              disabled={!field.value}
              loading={contextSwitch.isPending}
            >
              {t('submit')}
            </Button>
            <p className="mt-4 font-body text-[14.5px] font-semibold text-soft">
              {t('switchHint')}
            </p>
          </>
        )}
      />
    </Form>
  )
}
