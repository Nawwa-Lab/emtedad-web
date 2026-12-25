'use client'

import { Button } from '@/components/ui/button'
import { useRouter } from '@/i18n/navigation'
import { useTransition, type ReactNode } from 'react'

export function RetryButton({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <Button loading={isPending} onClick={() => startTransition(() => router.refresh())}>
      {children}
    </Button>
  )
}
