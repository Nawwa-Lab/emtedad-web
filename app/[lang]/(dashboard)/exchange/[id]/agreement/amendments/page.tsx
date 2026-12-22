'use client'

import { useRouter } from '@/i18n/navigation'
import { useEffect } from 'react'
import { useExchange } from '../../layout'

export default function AmendmentsPage() {
  const { id } = useExchange()
  const router = useRouter()

  useEffect(() => {
    router.replace(`/exchange/${id}/agreement`)
  }, [id, router])

  return null
}
