'use client'

import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import LanternIcon from '@/icons/lantern.svg'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'

export default function DashboardError({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  const t = useTranslations('loadError')

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div role="alert">
      <EmptyState
        icon={LanternIcon}
        title={t('title')}
        description={t('description')}
        action={<Button onClick={retry}>{t('retry')}</Button>}
      />
    </div>
  )
}
