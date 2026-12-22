import { MaktabOfficeNav } from '@/components/MaktabOfficeNav'
import { formatNumber } from '@/lib/utils'
import { notificationServerApi } from '@/services/notifications/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { NotificationsList } from './notifications-list'

export default async function NotificationsPage() {
  const [t, locale, res] = await Promise.all([
    getTranslations('notifications'),
    getLocale(),
    notificationServerApi.list(),
  ])

  return (
    <div>
      <header className="mb-2 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1]">{t('title')}</h1>
        <p className="pb-2.5 font-body text-[17px] font-medium text-soft">
          {t('description', {
            name: '',
            count: formatNumber(res.data?.unreadCount ?? 0, { locale }),
          })}
        </p>
      </header>

      <MaktabOfficeNav active="notifications" className="mt-5 mb-[22px]" />

      <NotificationsList initialItems={res.data?.items ?? []} />
    </div>
  )
}
