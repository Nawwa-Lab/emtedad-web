import { Badge } from '@/components/ui/badge'
import type { ExchangeStatus } from '@/services/exchanges/types'
import { cn } from 'cn'
import { useTranslations } from 'next-intl'

type BadgeColor = 'gold' | 'red' | 'blue' | 'surface'

const statusStyles: Record<ExchangeStatus, { color: BadgeColor; className?: string }> = {
  pending: { color: 'red' },
  in_progress: { color: 'blue' },
  completed: { color: 'gold' },
  released: { color: 'gold' },
  disputed: { color: 'red' },
  cancelled: { color: 'surface', className: 'border-dashed text-soft' },
}

export function ExchangeStatusBadge({
  status,
  className,
}: {
  status: ExchangeStatus
  className?: string
}) {
  const t = useTranslations('global.exchangeStatuses')
  const style = statusStyles[status] ?? { color: 'surface' as const }

  return (
    <Badge
      color={style.color}
      effect="flat"
      className={cn('shrink-0 font-extrabold', style.className, className)}
    >
      {t(status)}
    </Badge>
  )
}
