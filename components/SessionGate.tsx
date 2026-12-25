'use client'

import { Loader } from '@/components/ui/loader'
import { useUser } from '@/contexts/UserContext'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'

/** Holds back content that needs to know who the user is until the session is resolved. */
export function SessionGate({ children }: { children: ReactNode }) {
  const t = useTranslations('global.loading')
  const { isLoading } = useUser()

  return isLoading ? <Loader description={t('description')} /> : children
}
