'use client'

import { Link } from '@/i18n/navigation'
import StarIcon from '@/icons/star.svg'
import { formatNumber } from '@/lib/utils'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { PersonalBalancePane } from './personal-balance-pane'

export function CommunityBalances() {
  const t = useTranslations('maktabCommunity')
  const tBalance = useTranslations('maktabPersonalBalance')
  const locale = useLocale()
  const number = (value: number) => formatNumber(value, { locale })

  return (
    <>
      <PersonalBalancePane kind="community">
        {(balance) => (
          <div className="mb-6 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[460px]:grid-cols-1">
            {[
              {
                key: 'spendable',
                lead: true,
                value: balance.spendable,
                label: t('bal.spendable'),
                note: balance.reserved
                  ? tBalance('reservedNote', { amount: number(balance.reserved) })
                  : t('bal.spendableNote'),
              },
              {
                key: 'allowance',
                value: balance.allowance,
                label: t('bal.allowance'),
                note: t('bal.allowanceNote'),
              },
              {
                key: 'remaining',
                value: balance.remaining,
                label: t('bal.remaining'),
                note: t('bal.remainingNote', { spent: number(balance.used) }),
              },
              {
                key: 'advance',
                value: balance.advance,
                label: tBalance('advance'),
                note: tBalance('advanceNote'),
              },
            ].map((card) => (
              <div
                key={card.key}
                className={cn(
                  'relative flex flex-col rounded-panel border-3 border-ink p-[20px_22px_18px] shadow-[5px_5px_0] shadow-ink',
                  card.lead ? 'bg-gold' : 'bg-surface',
                )}
              >
                <div
                  className={cn(
                    'mb-3 grid size-8 place-items-center overflow-hidden',
                    card.lead ? 'opacity-[0.72]' : 'opacity-[0.52]',
                  )}
                >
                  <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
                </div>
                <span className="font-display text-[42px]/[0.95] tabular-nums max-[460px]:text-[38px]">
                  {number(card.value)}
                </span>
                <span className="font-body mt-[9px] mb-2.5 text-[13.5px]/[1.5] font-extrabold">
                  {card.label}
                </span>
                <span
                  className={cn(
                    'font-body mt-auto border-t-[2.5px] border-dashed pt-[9px] text-[12.5px]/[1.65] font-semibold text-soft',
                    card.lead ? 'border-ink/40' : 'border-ink/[0.28]',
                  )}
                >
                  {card.note}
                </span>
              </div>
            ))}
          </div>
        )}
      </PersonalBalancePane>

      {/* governance note — .note */}
      <div className="mt-6 flex items-start gap-[13px] rounded-card border-[2.5px] border-dashed border-ink bg-paper p-[15px_18px]">
        <div className="grid size-[30px] shrink-0 place-items-center overflow-hidden opacity-60">
          <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
        </div>
        <p className="font-body text-[14.5px]/[1.85] font-semibold text-soft">
          {t.rich('balanceNote', {
            b: (chunks) => <b className="font-extrabold text-ink">{chunks}</b>,
            wishes: (chunks) => (
              <Link
                href="/shbeik-lbeik/browse"
                className="border-b-[2.5px] border-red pb-px font-extrabold text-ink hover:text-red"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    </>
  )
}
