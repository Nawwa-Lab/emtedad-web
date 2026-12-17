import { ManagementNav } from '@/components/ManagementNav'
import KeyIcon from '@/icons/key.svg'
import LanternIcon from '@/icons/lantern.svg'
import { Link } from '@/i18n/navigation'
import { workspaceServerApi } from '@/services/workspace/server'
import { getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { MembersList } from './members-list'

export default async function MembersManagementPage() {
  const [t, res] = await Promise.all([
    getTranslations('management.members'),
    workspaceServerApi.getManagementMembers(),
  ])

  return (
    <div className="mx-auto -mt-0.5 max-w-[980px]">
      <header className="mb-[26px] flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1.14] text-ink max-[520px]:text-[40px]">
          {t('title')}
        </h1>
        <p className="pb-1.5 font-body text-[17px] font-medium text-soft">{t('description')}</p>
      </header>

      <ManagementNav active="members" className="mt-0 mb-[26px]" />

      <MembersList initialItems={res.data.items} />

      <ManagementNote icon={KeyIcon}>
        {t.rich('note', {
          strong: (chunks) => <strong className="text-ink">{chunks}</strong>,
          organizations: (chunks) => (
            <Link
              href="/management/organizations"
              className="inline border-b-[2.5px] border-red pb-px font-extrabold text-ink hover:text-red"
            >
              {chunks}
            </Link>
          ),
        })}
      </ManagementNote>
      <ManagementNote icon={LanternIcon}>
        {t.rich('supportNote', {
          strong: (chunks) => <strong className="text-ink">{chunks}</strong>,
          office: (chunks) => (
            <Link
              href="/office/team"
              className="inline border-b-[2.5px] border-red pb-px font-extrabold text-ink hover:text-red"
            >
              {chunks}
            </Link>
          ),
        })}
      </ManagementNote>
    </div>
  )
}

function ManagementNote({ icon, children }: { icon: typeof KeyIcon; children: React.ReactNode }) {
  return (
    <aside className="mt-4 flex items-start gap-[13px] rounded-card border-[2.5px] border-dashed border-ink bg-paper px-[18px] py-[15px]">
      <span className="grid h-[30px] w-7 shrink-0 place-items-center overflow-hidden">
        <Image src={icon} alt="" className="max-h-full max-w-full" />
      </span>
      <p className="font-body text-[14.5px]/[1.85] font-semibold text-soft">{children}</p>
    </aside>
  )
}
