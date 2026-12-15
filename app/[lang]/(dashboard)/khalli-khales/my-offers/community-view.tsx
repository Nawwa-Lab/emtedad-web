'use client'

import { ServiceCard } from '@/components/ServicesCard'
import PlantIcon from '@/icons/plant.svg'
import { formatNumber } from '@/lib/utils'
import { khalliApi } from '@/services/khalli'
import type { MyOfferCard, MyOfferTxStatus } from '@/services/khalli'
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

type CommunityAudience = 'org' | 'mem'
const statuses: MyOfferTxStatus[] = ['none', 'ask', 'doing', 'done']

export function CommunityOffersView({ offers }: { offers: MyOfferCard[] }) {
  const t = useTranslations('khalliKhalesMyOffers')
  const browse = useTranslations('khalliKhalesBrowse')
  const shared = useTranslations('khalliKhalesShared')
  const locale = useLocale()
  const actionLabels = useCardActionLabels()
  const router = useRouter()

  const [audience, setAudience] = useState<CommunityAudience>('org')
  const [status, setStatus] = useState<MyOfferTxStatus>('none')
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

  const audienceLabels: Record<CommunityAudience, string> = {
    org: t('typeOrgs'),
    mem: t('typeMembers'),
  }
  const statusLabels: Record<MyOfferTxStatus, string> = {
    none: shared('statusNone'),
    ask: shared('statusAsk'),
    doing: shared('statusDoing'),
    done: shared('statusDone'),
  }

  const displayedOffers = offers.filter(
    (offer) =>
      offer.audience === audience && offer.offerStatus === status && !removedIds.has(offer.id),
  )
  const statusLabel = statusLabels[status]
  const audienceLabel = audienceLabels[audience]
  const count = formatNumber(displayedOffers.length, { locale })

  return (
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
            label: t('filterAudience'),
            options: (Object.keys(audienceLabels) as CommunityAudience[]).map((key) => ({
              key,
              label: audienceLabels[key],
            })),
            value: audience,
            onChange: (key) => setAudience(key as CommunityAudience),
          },
          {
            label: shared('filterStatus'),
            options: statuses.map((key) => ({ key, label: statusLabels[key] })),
            value: status,
            onChange: (key) => setStatus(key as MyOfferTxStatus),
          },
        ]}
      />

      <ResLine icon={PlantIcon}>
        {displayedOffers.length > 0
          ? shared.rich('reslineCountType', {
              b: reslineBold,
              count,
              label: statusLabel,
              type: audienceLabel,
            })
          : shared('reslineNoneType', { label: statusLabel, type: audienceLabel })}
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
        <EmptyState title={t('emptyTitle', { label: statusLabel })} />
      )}
    </>
  )
}
