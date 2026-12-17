'use client'

import { Link } from '@/i18n/navigation'
import { cn } from 'cn'
import { useTranslations } from 'next-intl'

export type MaktabOfficeNavKey = 'balances' | 'favourites' | 'team' | 'notifications' | 'messages'

const items: Array<{ key: MaktabOfficeNavKey; href: string }> = [
  { key: 'balances', href: '/maktab/balances' },
  { key: 'favourites', href: '/maktab/favourites' },
  { key: 'team', href: '/maktab/team' },
  { key: 'notifications', href: '/maktab/notifications' },
  { key: 'messages', href: '/maktab/messages' },
]

export const maktabTabClass =
  'inline-flex rounded-full border-[2.5px] border-ink bg-surface px-[22px] py-[11px] font-display text-[19px]/[1] text-ink no-underline shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow,background-color] duration-[120ms] hover:translate-x-px hover:translate-y-px hover:bg-gold hover:shadow-[2px_2px_0]'

export function MaktabOfficeNav({
  active,
  className,
}: {
  active: MaktabOfficeNavKey
  className?: string
}) {
  const t = useTranslations('maktabNav')

  return (
    <nav aria-label={t('label')} className={cn('mt-5 mb-7 flex flex-wrap gap-2.5', className)}>
      {items.map((item) =>
        item.key === active ? (
          <span
            key={item.key}
            aria-current="page"
            className={cn(maktabTabClass, 'bg-red text-surface')}
          >
            {t(item.key)}
          </span>
        ) : (
          <Link key={item.key} href={item.href} className={maktabTabClass}>
            {t(item.key)}
          </Link>
        ),
      )}
    </nav>
  )
}
