import { Link } from '@/i18n/navigation'
import type { CurrentUserProfile } from '@/services/auth/types'
import { serverRequest } from '@/services/http/server'
import { memberApi } from '@/services/members'
import { ChevronLeft } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { EditProfileForm } from './edit-profile-form'

export default async function EditProfilePage() {
  const t = await getTranslations('editProfile')
  const { account } = await serverRequest<CurrentUserProfile>('/api/v1/users/me')
  const { data } = await memberApi.getPublicProfile(account.uuid)

  return (
    <div className="mx-auto w-full max-w-[720px] pb-10">
      <Link
        href={`/member/${account.uuid}`}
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
      <EditProfileForm member={data.member} user={account} />
    </div>
  )
}
