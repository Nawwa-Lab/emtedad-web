'use client'

import { buttonVariants } from '@/components/ui/button'
import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import { Pencil } from 'lucide-react'
import { useTranslations } from 'next-intl'

export function EditOrganizationLink({ organizationId }: { organizationId: string }) {
  const { user } = useUser()
  const t = useTranslations('editOrganization')

  const isOrgAdmin = user?.role === 'org_admin' && user.org?.organizationId === organizationId
  const isEmtedadAdmin = user?.role === 'emtedad_admin'
  if (!user || (!isOrgAdmin && !isEmtedadAdmin)) return null

  return (
    <Link href={`/organization/${organizationId}/edit`} className={buttonVariants({ size: 'sm' })}>
      <Pencil className="size-3.5" strokeWidth={2.5} />
      {t('editOrganization')}
    </Link>
  )
}
