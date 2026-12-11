'use client'

import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Button, buttonVariants } from '@/components/ui/button'
import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import DnaIcon from '@/icons/dna.svg'
import WaveIcon from '@/icons/wave.svg'
import { formatNumber } from '@/lib/utils'
import { ChevronLeft } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { use, useState } from 'react'

const chain = ['invite', 'decide', 'publish'] as const

const sheetClass =
  'mb-[22px] rounded-panel border-3 border-ink bg-surface px-7 py-[26px] shadow-[6px_6px_0] shadow-ink max-[620px]:px-[18px] max-[620px]:py-[22px]'

const sheetTitleClass = 'flex items-center gap-[13px] font-display text-[25px]/[1.25]'

const iconClass = 'grid h-[34px] w-8 shrink-0 place-items-center overflow-hidden'

const imageClass = 'max-h-full max-w-full object-contain'

export default function NetworkMeetingPage({ params }: PageProps<'/[lang]/maktab/meetings/[id]'>) {
  const { id } = use(params)
  const t = useTranslations('announcements.meetingHost')
  const locale = useLocale()
  const { user } = useUser()
  const [deferred, setDeferred] = useState(false)
  const organization = user?.org?.legalName ?? ''

  return (
    <RoleRouteGuard roles={['org_admin', 'emtedad_admin']}>
      <div className="mx-auto max-w-245">
        <Link
          href="/maktab"
          className="mb-4 inline-flex items-center gap-2.5 font-body text-[15.5px] font-bold text-ink hover:text-red"
        >
          <span className="grid size-9.5 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-surface p-2.25 text-ink shadow-[3px_3px_0] shadow-ink">
            <ChevronLeft className="h-full w-full rtl:rotate-180" strokeWidth={3.2} />
          </span>
          {t('back')}
        </Link>

        <header className="mb-6.5 flex flex-wrap items-end gap-5">
          <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1.14] max-[520px]:text-[40px]">
            {t('title')}
          </h1>
          {organization && (
            <p className="pb-1.5 font-body text-[17px] font-medium text-soft">
              {t('description', { org: organization })}
            </p>
          )}
        </header>

        {deferred ? (
          <section className={`${sheetClass} text-center`}>
            <h2 className={`${sheetTitleClass} justify-center`}>
              <span className={iconClass}>
                <Image src={WaveIcon} alt="" className={imageClass} />
              </span>
              {t('deferredTitle')}
            </h2>
            <p className="mt-2.25 mb-5 font-body text-[16px]/[1.95] font-medium text-soft">
              {t.rich('deferredBody', {
                org: (chunks) => (
                  <Link
                    href="/organization/workshop-studio"
                    className="inline font-extrabold text-ink border-b-[2.5px] border-red pb-px hover:text-red"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
            <Button variant="outline" effect="flat" onClick={() => setDeferred(false)}>
              {t('backAction')}
            </Button>
          </section>
        ) : (
          <>
            <section className="mb-6.5 rounded-panel border-3 border-ink bg-gold px-7.5 py-7 shadow-[8px_8px_0] shadow-ink max-[620px]:px-5 max-[620px]:py-6">
              <span className="inline-block rounded-full border-2 border-ink bg-surface px-3.25 py-0.75 font-body text-[12px] font-extrabold">
                {t('turnBadge')}
              </span>
              <h2 className="mt-3.25 font-display text-[clamp(26px,4vw,34px)]/[1.2]">
                {t('turnTitle')}
              </h2>
              <p className="mt-3 font-body text-[15.5px]/[1.9] font-semibold text-ink/82">
                {t.rich('turnBody', {
                  strong: (chunks) => <strong className="font-extrabold">{chunks}</strong>,
                })}
              </p>
              <div className="mt-5.5 flex flex-wrap items-center gap-3">
                <Link
                  href={`/maktab/meetings/${id}/create`}
                  className={buttonVariants({ class: 'font-extrabold' })}
                >
                  {t('accept')}
                </Link>
                <Button
                  variant="outline"
                  effect="flat"
                  className="bg-surface"
                  onClick={() => setDeferred(true)}
                >
                  {t('defer')}
                </Button>
                <span className="inline-flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-surface px-4.25 py-1.75 font-body text-[13.5px] font-extrabold">
                  {t('daysLeft')}
                </span>
              </div>
            </section>

            <section className={sheetClass}>
              <h2 className={sheetTitleClass}>
                <span className={iconClass}>
                  <Image src={DnaIcon} alt="" className={imageClass} />
                </span>
                {t('howTitle')}
              </h2>
              <div className="mt-5 grid grid-cols-3 gap-3.5 max-[760px]:grid-cols-1">
                {chain.map((step, index) => (
                  <div
                    key={step}
                    className="min-w-0 rounded-card border-[2.5px] border-ink bg-paper px-4.5 py-4"
                  >
                    <span className="mb-2.5 grid size-6.5 place-items-center rounded-full bg-ink font-display text-[13px]/[1] tabular-nums text-surface">
                      {formatNumber(index + 1, { locale })}
                    </span>
                    <b className="block font-display text-[18px]/[1.3] font-normal">
                      {t(`chain.${step}.title`)}
                    </b>
                    <p className="mt-1.5 font-body text-[13px]/[1.75] font-semibold text-soft">
                      {t(`chain.${step}.body`)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </RoleRouteGuard>
  )
}
