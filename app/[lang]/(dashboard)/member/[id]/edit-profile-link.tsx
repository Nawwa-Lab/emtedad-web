'use client'

import { buttonVariants } from '@/components/ui/button'
import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import { Pencil } from 'lucide-react'
import { useTranslations } from 'next-intl'

export function EditProfileLink({ memberId }: { memberId: string }) {
  const { user } = useUser()
  const t = useTranslations('editProfile')

  if (!user || user.uuid !== memberId) return null

  return (
    <Link href="/account/edit" className={buttonVariants({ size: 'sm' })}>
      <Pencil className="size-3.5" strokeWidth={2.5} />
      {t('editProfile')}
    </Link>
  )
}

export function MemberHandle({ memberId }: { memberId: string }) {
  const { user } = useUser()

  if (!user || user.uuid !== memberId || !user.username) return null

  return (
    <span
      className="inline-flex items-center px-4 text-soft font-body text-[15px] font-bold"
      dir="ltr"
    >
      @{user.username}
    </span>
  )
}
