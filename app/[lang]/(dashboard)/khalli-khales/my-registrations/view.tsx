'use client'

import { CommunityRouteGuard } from '@/components/CommunityRouteGuard'
import { ServiceCard } from '@/components/ServicesCard'
import PlantIcon from '@/icons/plant.svg'
import { formatNumber } from '@/lib/utils'
import type { RegistrationCard, RegistrationCardStatus } from '@/services/khalli'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import {
  EmptyState,
  FilterBar,
  PageHead,
  ResLine,
  SubTabs,
  reslineBold,
  useCardActionLabels,
} from '../components'

const statuses: RegistrationCardStatus[] = ['reg', 'wait', 'att', 'cx']

export function MyRegistrationsView({ registrations }: { registrations: RegistrationCard[] }) {
  const t = useTranslations('khalliKhalesMyRegistrations')
  const browse = useTranslations('khalliKhalesBrowse')
  const shared = useTranslations('khalliKhalesShared')
  const locale = useLocale()
  const actionLabels = useCardActionLabels()

  const [status, setStatus] = useState<RegistrationCardStatus>('reg')

  const statusLabels: Record<RegistrationCardStatus, string> = {
    reg: t('statusRegistered'),
    wait: t('statusWaitlist'),
    att: t('statusAttended'),
    cx: t('statusCancelled'),
  }

  const displayedRegistrations = registrations.filter((r) => r.registrationStatus === status)
  const statusLabel = statusLabels[status]
  const count = formatNumber(displayedRegistrations.length, { locale })

  return (
    <CommunityRouteGuard>
      <>
        <PageHead title={browse('title')} subtitle={t('subtitle')} />
        <SubTabs
          links={[
            { href: '/khalli-khales/browse', label: browse('link1') },
            { href: '/khalli-khales/my-offers', label: browse('link2') },
            { href: '/khalli-khales/my-asks', label: browse('link3') },
            { href: '/khalli-khales/my-registrations', label: browse('link4') },
            { href: '/khalli-khales/history', label: browse('link5') },
          ]}
        />

        <FilterBar
          rows={[
            {
              label: shared('filterStatus'),
              options: statuses.map((key) => ({ key, label: statusLabels[key] })),
              value: status,
              onChange: (key) => setStatus(key as RegistrationCardStatus),
            },
          ]}
        />

        <ResLine icon={PlantIcon}>
          {displayedRegistrations.length > 0
            ? shared.rich('reslineCount', { b: reslineBold, count, label: statusLabel })
            : shared('reslineNone', { label: statusLabel })}
        </ResLine>

        {displayedRegistrations.length > 0 ? (
          <div className="grid gap-5 min-[761px]:grid-cols-2">
            {displayedRegistrations.map((reg) => (
              <ServiceCard
                key={reg.id}
                category={reg.category}
                title={reg.title}
                desc={reg.desc}
                providerName={reg.providerName}
                price={reg.price}
                detail={reg.detail}
                badgeVariant={reg.badgeVariant ?? 'blue'}
                expandAriaLabel={shared('expandAria')}
                hideCurrency={reg.free}
                hidePriceNote={reg.free}
                infoRows={reg.infoRows}
                statePill={{
                  label: statusLabel,
                  variant: status === 'wait' || status === 'cx' ? 'off' : 'ok',
                }}
                actions={reg.actions.map((action) => ({
                  label: actionLabels[action.key as keyof typeof actionLabels],
                  variant: action.variant,
                  href: action.href,
                }))}
              />
            ))}
          </div>
        ) : (
          <EmptyState title={t('emptyTitle', { label: statusLabel })} />
        )}
      </>
    </CommunityRouteGuard>
  )
}
