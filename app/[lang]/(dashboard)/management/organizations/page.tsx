import { ManagementNav } from '@/components/ManagementNav'
import KeyIcon from '@/icons/key.svg'
import { formatNumber } from '@/lib/utils'
import { workspaceServerApi } from '@/services/workspace/server'
import { cn } from 'cn'
import { getLocale, getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { OrganizationsList } from './organizations-list'

export default async function OrganizationsManagementPage() {
  const [t, locale, res] = await Promise.all([
    getTranslations('management.organizations'),
    getLocale(),
    workspaceServerApi.getManagementOrganizations(),
  ])

  const steps = t.raw('steps') as Array<{ title: string; description: string }>

  return (
    <div className="mx-auto -mt-0.5 max-w-[980px]">
      <header className="mb-[26px] flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1.14] text-ink max-[520px]:text-[40px]">
          {t('title')}
        </h1>
        <p className="pb-1.5 font-body text-[17px] font-medium text-soft">{t('description')}</p>
      </header>

      <ManagementNav active="organizations" className="mt-0 mb-[26px]" />

      <section className="mb-[26px] rounded-panel border-[3px] border-ink bg-blue px-7 py-6 text-surface shadow-[6px_6px_0] shadow-ink">
        <h2 className="flex items-center gap-[13px] font-display text-[24px]/[1.3]">
          <span className="grid h-[34px] w-8 shrink-0 place-items-center overflow-hidden">
            <Image src={KeyIcon} alt="" className="max-h-full max-w-full" />
          </span>
          {t('flowTitle')}
        </h2>
        <p className="mt-2.5 font-body text-[15px]/[1.9] font-semibold">
          {t.rich('flowDescription', {
            strong: (chunks) => <strong className="font-extrabold">{chunks}</strong>,
          })}
        </p>
        <ol className="mt-[22px] grid grid-cols-4 gap-3.5 max-[860px]:grid-cols-2 max-[480px]:grid-cols-1">
          {steps.map((step, index) => {
            const active = index === 2
            return (
              <li
                key={step.title}
                className={cn(
                  'min-w-0 rounded-card border-[2.5px] px-4 py-[15px]',
                  active
                    ? 'border-ink bg-gold text-ink shadow-[4px_4px_0] shadow-ink'
                    : 'border-surface/40 bg-surface/10 opacity-60',
                )}
              >
                <span
                  className={cn(
                    'mb-2.5 grid size-[26px] place-items-center rounded-full font-display text-[14px]/[1]',
                    active ? 'bg-ink text-surface' : 'bg-surface text-ink',
                  )}
                >
                  {formatNumber(index + 1, { locale })}
                </span>
                <strong className="block font-display text-[17px]/[1.3] font-normal">
                  {step.title}
                </strong>
                <p className="mt-1.5 font-body text-[12.5px]/[1.7] font-semibold opacity-85">
                  {step.description}
                </p>
              </li>
            )
          })}
        </ol>
      </section>

      <OrganizationsList initialItems={res.data.items} />

      <aside className="mt-4 flex items-start gap-[13px] rounded-card border-[2.5px] border-dashed border-ink bg-paper px-[18px] py-[15px]">
        <span className="grid h-[30px] w-7 shrink-0 place-items-center overflow-hidden">
          <Image src={KeyIcon} alt="" className="max-h-full max-w-full" />
        </span>
        <p className="font-body text-[14.5px]/[1.85] font-semibold text-soft">
          {t.rich('note', {
            strong: (chunks) => <strong className="text-ink">{chunks}</strong>,
          })}
        </p>
      </aside>
    </div>
  )
}
