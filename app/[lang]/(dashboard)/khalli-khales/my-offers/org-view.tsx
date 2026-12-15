'use client'

import { ServiceCard } from '@/components/ServicesCard'
import PlantIcon from '@/icons/plant.svg'
import { formatNumber } from '@/lib/utils'
import { khalliApi } from '@/services/khalli'
import type {
  MyOfferActivityStatus,
  MyOfferCard,
  MyOfferTxStatus,
  MyOfferType,
} from '@/services/khalli'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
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

type OrgOfferStatus = MyOfferActivityStatus | MyOfferTxStatus

const statusSets: Record<MyOfferType, OrgOfferStatus[]> = {
  act: ['open', 'closed', 'done'],
  svc: ['none', 'ask', 'doing', 'done'],
  res: ['none', 'ask', 'doing', 'done'],
}

export function OrgOffersView({ offers }: { offers: MyOfferCard[] }) {
  const t = useTranslations('khalliKhalesMyOffersOrg')
  const browse = useTranslations('khalliKhalesBrowse')
  const shared = useTranslations('khalliKhalesShared')
  const locale = useLocale()
  const actionLabels = useCardActionLabels()
  const router = useRouter()

  const [type, setType] = useState<MyOfferType>('act')
  const [status, setStatus] = useState<OrgOfferStatus>('open')
  const [unpublishing, setUnpublishing] = useState<string | null>(null)
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set())

  const handleUnpublish = async (offerId: string) => {
    if (unpublishing) return
    setUnpublishing(offerId)
    try {
      await khalliApi.unpublishOffer(offerId)
      setRemovedIds((prev) => new Set(prev).add(offerId))
      router.refresh()
    } finally {
      setUnpublishing(null)
    }
  }

  const typeLabels: Record<MyOfferType, string> = {
    act: t('typeActivities'),
    svc: t('typeServices'),
    res: t('typeResources'),
  }
  const statusLabels: Record<OrgOfferStatus, string> = {
    open: t('statusOpen'),
    closed: t('statusClosed'),
    done: t('statusFinished'),
    none: shared('statusNone'),
    ask: shared('statusAsk'),
    doing: shared('statusDoing'),
  }

  const displayedOffers = offers.filter(
    (offer) =>
      offer.offerType === type && offer.offerStatus === status && !removedIds.has(offer.id),
  )
  const statusLabel = statusLabels[status]
  const typeLabel = typeLabels[type]
  const count = formatNumber(displayedOffers.length, { locale })

  const changeType = (nextType: MyOfferType) => {
    setType(nextType)
    setStatus(statusSets[nextType][0])
  }

  return (
    <>
      <PageHead title={browse('title')} subtitle={t('subtitle')} />
      <SubTabs
        links={[
          { href: '/khalli-khales/browse', label: browse('link1') },
          { href: '/khalli-khales/my-offers', label: browse('link2') },
          { href: '/khalli-khales/my-asks', label: browse('link3') },
        ]}
      />

      <FilterBar
        rows={[
          {
            label: shared('filterType'),
            options: (Object.keys(typeLabels) as MyOfferType[]).map((key) => ({
              key,
              label: typeLabels[key],
            })),
            value: type,
            onChange: (key) => changeType(key as MyOfferType),
          },
          {
            label: shared('filterStatus'),
            options: statusSets[type].map((key) => ({ key, label: statusLabels[key] })),
            value: status,
            onChange: (key) => setStatus(key as OrgOfferStatus),
          },
        ]}
      />

      <ResLine icon={PlantIcon}>
        {displayedOffers.length > 0
          ? shared.rich('reslineCountType', {
              b: reslineBold,
              count,
              label: statusLabel,
              type: typeLabel,
            })
          : shared('reslineNoneType', { label: statusLabel, type: typeLabel })}
      </ResLine>

      {displayedOffers.length > 0 ? (
        <div className="grid gap-5 min-[761px]:grid-cols-2">
          {displayedOffers.map((offer) => (
            <ServiceCard
              key={offer.id}
              category={offer.category}
              title={offer.title}
              desc={offer.desc}
              providerName={offer.providerName}
              providerRate={offer.providerRate}
              price={offer.price}
              detail={offer.detail}
              badgeVariant={offer.badgeVariant ?? 'blue'}
              expandAriaLabel={shared('expandAria')}
              hideCurrency={offer.free}
              hidePriceNote={offer.free}
              infoRows={offer.infoRows}
              actions={offer.actions.map((action) => ({
                label: actionLabels[action.key as keyof typeof actionLabels],
                variant: action.variant,
                href:
                  action.key === 'edit' ? `/khalli-khales/offers/${offer.id}/edit` : action.href,
                onClick:
                  action.key === 'delete' || action.key === 'unpublish'
                    ? () => handleUnpublish(offer.id)
                    : undefined,
              }))}
            />
          ))}
        </div>
      ) : (
        <EmptyState title={t('emptyTitle', { type: typeLabel, label: statusLabel })} />
      )}
    </>
  )
}
