'use client'

import { Link } from '@/i18n/navigation'
import { formatNumber } from '@/lib/utils'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'

export type MaktabTeamNavKey = 'members' | 'invite' | 'admins' | 'assignments' | 'drafts'

const items: Array<{ key: MaktabTeamNavKey; href: string }> = [
  { key: 'members', href: '/maktab/team' },
  { key: 'invite', href: '/maktab/team/invite' },
  { key: 'admins', href: '/maktab/team/admins' },
  { key: 'assignments', href: '/maktab/team/assignments' },
  { key: 'drafts', href: '/namliya/drafts' },
]

const subtabClass =
  'relative inline-flex rounded-full border-[2.5px] border-ink bg-surface px-[18px] py-2 font-body text-[15px] font-bold text-ink no-underline transition-colors hover:bg-gold'

export function MaktabTeamNav({
  active,
  counts,
  showDrafts = false,
  className,
}: {
  active: MaktabTeamNavKey
  counts: Partial<Record<MaktabTeamNavKey, number>>
  showDrafts?: boolean
  className?: string
}) {
  const t = useTranslations('maktabTeam')
  const locale = useLocale()
  const visibleItems = showDrafts ? items : items.filter((item) => item.key !== 'drafts')

  return (
    <nav aria-label={t('navLabel')} className={cn('mb-[26px] flex flex-wrap gap-[9px]', className)}>
      {visibleItems.map((item) => {
        const count = counts[item.key]
        const label = t(`nav.${item.key}`)
        const badge = count ? (
          <i
            aria-hidden
            className={cn(
              'absolute -top-[11px] -start-[11px] z-3 grid h-6 min-w-6 place-items-center rounded-full border-[2.5px] border-ink bg-red px-1.5 font-body text-[13px]/[1] font-extrabold text-surface tabular-nums shadow-[2px_2px_0] shadow-ink',
              item.key === active && 'bg-ink',
            )}
          >
            {formatNumber(count, { locale })}
          </i>
        ) : null

        return item.key === active ? (
          <span
            key={item.key}
            aria-current="page"
            className={cn(subtabClass, 'bg-ink text-surface hover:bg-ink')}
          >
            {label}
            {badge}
          </span>
        ) : (
          <Link key={item.key} href={item.href} className={subtabClass}>
            {label}
            {badge}
          </Link>
        )
      })}
    </nav>
  )
}
