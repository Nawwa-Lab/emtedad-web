'use client'
import { Link } from '@/i18n/navigation'
import { officeHref } from '@/lib/utils/context'
import { formatNumber } from '@/lib/utils/index'
import { cn } from 'cn'
import { MessageSquareIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Button } from './ui/button'
import { useUser } from '@/contexts/UserContext'

export function MessagesBell() {
  const tSidebar = useTranslations('sidebar')
  const locale = useLocale()
  const { user, unreadMessagesCount } = useUser()

  return (
    <Link
      href={officeHref('/maktab/messages', user)}
      aria-label={tSidebar('messages')}
      className={cn(unreadMessagesCount > 0 && 'origin-top animate-ring')}
    >
      <Button
        size="icon"
        variant="outline"
        shape="round"
        effect="flat"
        className="bg-paper size-11.5"
        aria-label={tSidebar('messages')}
        count={unreadMessagesCount ? formatNumber(unreadMessagesCount, { locale }) : undefined}
      >
        <MessageSquareIcon className="w-auto stroke-ink size-5 stroke-2" />
      </Button>
    </Link>
  )
}
