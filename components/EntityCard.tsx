import { StatusBadge, type Rating } from '@/components/StatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Link } from '@/i18n/navigation'
import { cn } from 'cn'
interface EntityCardProps {
  title: string
  entity: string
  entityFirstLetter: string
  viewProfileHref: string
  viewProfileLabel: string
  viewProfileRating?: Rating | null
  className?: string
}

export function EntityCard({
  title,
  entity,
  entityFirstLetter,
  viewProfileHref,
  viewProfileLabel,
  viewProfileRating,
  className,
}: EntityCardProps) {
  return (
    <Card className={cn('p-4 sm:p-6 bg-surface border border-line rounded-panel', className)}>
      <CardHeader className="font-display font-bold text-[16px] text-green-deep mb-0 p-0">
        {title}
      </CardHeader>
      <CardContent className="flex items-center gap-3.5 py-3.25 px-0 pb-0">
        <Avatar className="bg-green text-ink w-11 h-11 shrink-0">
          <AvatarFallback className="font-bold text-[17px]">{entityFirstLetter}</AvatarFallback>
        </Avatar>
        <div>
          <span className="block font-extrabold text-[13.5px] font-body">{entity}</span>
          <Link
            href={viewProfileHref}
            className="font-bold text-[11.5px] font-body hover:underline text-green-deep"
          >
            {viewProfileLabel}
          </Link>
        </div>
        {viewProfileRating && (
          <StatusBadge rating={viewProfileRating} shape="pill" className="text-ink! ms-auto" />
        )}
      </CardContent>
    </Card>
  )
}
