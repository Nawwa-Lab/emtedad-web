'use client'

import { Loader } from '@/components/ui/loader'
import { type User, UserContext, useUser } from '@/contexts/UserContext'
import { useTranslations } from 'next-intl'
import { type ReactNode, useMemo } from 'react'

/**
 * Holds back content that needs to know who the user is until the session is resolved.
 *
 * Pass the `account` loaded on the server to show the content right away. It stands in only until
 * the session stream answers.
 */
export function SessionGate({
  account = null,
  children,
}: {
  account?: User | null
  children: ReactNode
}) {
  const t = useTranslations('global.loading')
  const session = useUser()
  const value = useMemo(
    () =>
      session.isLoading && account ? { ...session, user: account, isLoading: false } : session,
    [session, account],
  )

  if (value.isLoading) return <Loader description={t('description')} />
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}
