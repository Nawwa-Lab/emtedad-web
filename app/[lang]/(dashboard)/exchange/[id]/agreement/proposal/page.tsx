import { Link } from '@/i18n/navigation'
import { ChevronLeft } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { getExchangeData } from '../../_components/exchange-data'
import { ProposalForm } from './proposal-form'

export default async function AgreementProposalPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [data, t] = await Promise.all([getExchangeData(id), getTranslations('agreements')])
  if (!data?.agreement) return null

  const editing = data.agreement.amendment?.status === 'pending'

  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-2.5">
        <Link
          href={`/exchange/${id}/agreement`}
          className="flex min-h-11 items-center gap-2.5 self-start font-body text-[16px] font-semibold text-ink no-underline"
        >
          <span className="grid size-[38px] place-items-center rounded-full border-2 border-ink bg-surface shadow-[3px_3px_0] shadow-ink">
            <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
          </span>
          {t('proposal.back')}
        </Link>
        <div className="flex flex-wrap items-baseline gap-x-[22px] gap-y-1">
          <h2 className="font-display text-[clamp(40px,4.6vw,60px)]/[1.25]">
            {editing ? t('pending.editAction') : t('proposal.title')}
          </h2>
          <p className="font-body text-[18px] text-soft">{t('proposal.subtitle')}</p>
        </div>
      </div>

      <ProposalForm editing={editing} />
    </div>
  )
}
