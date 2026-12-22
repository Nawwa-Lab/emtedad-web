'use client'

import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { useUser } from '@/contexts/UserContext'
import StarIcon from '@/icons/star.svg'
import { personalBalance, type PersonalBalance } from '@/services/workspace/personal-balance'
import { usePersonalOfficeQuery } from '@/services/workspace/queries'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'

/** Loads the personal balance and renders its cards, or why they cannot be shown. */
export function PersonalBalancePane({
  kind,
  children,
}: {
  kind: 'worker' | 'community'
  children: (balance: PersonalBalance) => ReactNode
}) {
  const t = useTranslations('maktabPersonalBalance')
  const { user } = useUser()
  const { data, isPending, isFetching, refetch } = usePersonalOfficeQuery(kind, user?.uuid)

  if (isPending) {
    return (
      <p role="status" className="py-6 text-center font-body text-[14px] font-semibold text-soft">
        {t('loading')}
      </p>
    )
  }

  // The office still loads when only the ledger is down, so a missing balance is a failure too.
  if (!data?.data.balance) {
    return (
      <EmptyState
        icon={StarIcon}
        title={t('errorTitle')}
        description={t('errorDescription')}
        action={
          <Button type="button" disabled={isFetching} onClick={() => void refetch()}>
            {t('retry')}
          </Button>
        }
      />
    )
  }

  return children(personalBalance(data.data.balance))
}
