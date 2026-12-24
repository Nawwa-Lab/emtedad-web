'use client'

import { ExchangeStatusBadge } from '@/components/ExchangeStatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import { formatNumber } from '@/lib/utils'
import { officeHref } from '@/lib/utils/context'
import type { AgreementVersion } from '@/services/agreements/types'
import type { ExchangeDetail, ExchangeSummary } from '@/services/exchanges/types'
import { ChevronLeft } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

type Props = {
  summary: ExchangeSummary
  agreement: (AgreementVersion & { missingRequiredFields: string[] }) | null
  exchange: ExchangeDetail | null
}

export function ExchangeHeader({ summary, agreement }: Props) {
  const t = useTranslations('messages')
  const tg = useTranslations('global')
  const locale = useLocale()
  const { user } = useUser()

  const recipient = summary.recipient
  const provider = summary.provider

  return (
    <>
      <Link
        href={officeHref('/maktab/messages', user)}
        className="mb-4 inline-flex items-center gap-2.5 font-body text-[15.5px] font-bold text-ink transition-colors hover:text-red"
      >
        <span className="grid size-[38px] shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-surface p-[9px] shadow-[3px_3px_0] shadow-ink">
          <ChevronLeft className="size-full rtl:rotate-180" strokeWidth={3.2} />
        </span>
        {t('backToMessages')}
      </Link>

      <Card className="mb-5 px-[26px] py-6 shadow-[6px_6px_0]">
        <CardContent>
          <div className="flex flex-wrap items-center gap-3.5">
            <h1 className="min-w-[250px] flex-1 font-display text-[clamp(28px,3.6vw,38px)]/[1.25]">
              {summary.title ?? t('conversationTitle')}
            </h1>
            <ExchangeStatusBadge status={summary.status} />
          </div>

          <div className="mt-[18px] flex flex-wrap items-center gap-3 border-t-[2.5px] border-dashed border-ink/25 pt-[18px]">
            <span className="flex items-center gap-[11px] rounded-full border-[2.5px] border-ink bg-paper py-[7px] ps-[7px] pe-4 font-body text-[15px] font-bold">
              <Avatar color="gold" effect="flat" className="size-[38px]">
                <AvatarFallback className="text-[17px]">
                  {Array.from(recipient.name).at(0) ?? '?'}
                </AvatarFallback>
              </Avatar>
              {recipient.name}
              <span className="font-body text-[13px] font-semibold text-soft">
                · {t('parties.student')}
              </span>
            </span>
            <span className="font-display text-[24px] text-red">{t('parties.arrow')}</span>
            <span className="flex items-center gap-[11px] rounded-full border-[2.5px] border-ink bg-paper py-[7px] ps-[7px] pe-4 font-body text-[15px] font-bold">
              <Avatar color="red" effect="flat" className="size-[38px]">
                <AvatarFallback className="text-[17px] text-surface">
                  {Array.from(provider.name).at(0) ?? '?'}
                </AvatarFallback>
              </Avatar>
              {provider.name}
              <span className="font-body text-[13px] font-semibold text-soft">
                · {t('parties.provider')}
              </span>
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <span className="min-w-[145px] flex-1 rounded-card border-[2.5px] border-ink bg-paper px-4 py-2.5">
              <span className="block font-body text-[12.5px] font-bold text-soft">
                {t('facts.value')}
              </span>
              <span className="mt-1 block font-display text-[20px]/[1.25]">
                {formatNumber(summary.shahamhamValue, { locale })} {t('shahamham')}
              </span>
            </span>
            {summary.assignedWorker && (
              <span className="min-w-[145px] flex-1 rounded-card border-[2.5px] border-ink bg-paper px-4 py-2.5">
                <span className="block font-body text-[12.5px] font-bold text-soft">
                  {t('facts.assignedMember')}
                </span>
                <span className="mt-1 block font-display text-[20px]/[1.25]">
                  {summary.assignedWorker.name}
                </span>
              </span>
            )}
            {agreement && (
              <span className="min-w-[145px] flex-1 rounded-card border-[2.5px] border-ink bg-paper px-4 py-2.5">
                <span className="block font-body text-[12.5px] font-bold text-soft">
                  {t('facts.agreement')}
                </span>
                <span className="mt-1 block font-display text-xl/tight">
                  <Link
                    href={`/exchange/${summary.exchangeId}/agreement`}
                    className="border-b-[2.5px] border-blue text-blue"
                  >
                    {t('facts.agreementVersion', {
                      version: formatNumber(agreement.version, { locale }),
                    })}
                  </Link>
                </span>
              </span>
            )}
            <span className="min-w-[145px] flex-1 rounded-card border-[2.5px] border-ink bg-paper px-4 py-2.5">
              <span className="block font-body text-[12.5px] font-bold text-soft">
                {t('facts.market')}
              </span>
              <span className="mt-1 block font-display text-[20px]/[1.25]">
                {tg(`markets.${summary.marketplaceType}`)}
              </span>
            </span>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
