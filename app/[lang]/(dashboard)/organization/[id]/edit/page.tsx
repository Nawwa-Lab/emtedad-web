import { Link } from '@/i18n/navigation'
import type { CurrentUserProfile } from '@/services/auth/types'
import { serverRequest } from '@/services/http/server'
import { organizationApi } from '@/services/organizations'
import { ChevronLeft } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { EditOrganizationForm } from './edit-organization-form'

export default async function EditOrganizationPage({
  params,
}: PageProps<'/[lang]/organization/[id]'>) {
  const { id } = await params
  const t = await getTranslations('editOrganization')
  const { account } = await serverRequest<CurrentUserProfile>('/api/v1/users/me')

  const isOrgAdmin = account.role === 'org_admin' && account.org?.organizationId === id
  const isEmtedadAdmin = account.role === 'emtedad_admin'
  if (!isOrgAdmin && !isEmtedadAdmin) {
    notFound()
  }

  const { data } = await organizationApi.getPublicProfile(id)

  return (
    <div className="mx-auto w-full max-w-[720px] pb-10">
      <Link
        href={`/organization/${id}`}
        className="mb-6 inline-flex items-center gap-2.5 font-body text-[15.5px] font-bold hover:text-red"
      >
        <span className="grid size-11.5 place-items-center rounded-full border-[2.5px] border-ink bg-surface shadow-[3px_3px_0_#1A1714]">
          <ChevronLeft className="size-5.5 rtl:rotate-180" strokeWidth={3.2} />
        </span>
        {t('backToProfile')}
      </Link>
      <h1 className="mb-2 font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.15]">
        {t('pageTitle')}
      </h1>
      <p className="mb-8 font-body text-[16px] font-medium text-soft">{t('pageDescription')}</p>
      <EditOrganizationForm organization={data.organization} />
    </div>
  )
}
