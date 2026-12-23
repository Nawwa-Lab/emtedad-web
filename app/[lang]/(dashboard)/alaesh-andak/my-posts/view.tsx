'use client'

import { AlaeshHeader } from '@/components/AlaeshHeader'
import {
  AlaeshRequestCard,
  AlaeshRequestDialog,
  type AlaeshMarket,
  type AlaeshRequestCardData,
} from '@/components/AlaeshRequestCard'
import { toast } from '@/components/ui/toast'
import LanternIcon from '@/icons/lantern.svg'
import TargetIcon from '@/icons/target.svg'
import { useRouter } from '@/i18n/navigation'
import { formatNumber } from '@/lib/utils'
import { alaeshApi, type AlaeshListing, type AlaeshResponder } from '@/services/alaesh'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import {
  formatListingCategory,
  formatListingPublished,
  formatListingTimeframe,
  toAlaeshCardData,
} from '../listing'

type RequestView = 'open' | 'history'
type MarketFilter = Exclude<AlaeshMarket, 'public'> | 'all'

export function MyPostsView({ listings }: { listings: AlaeshListing[] }) {
  const t = useTranslations('alaesh')
  const locale = useLocale()
  const router = useRouter()
  const [view, setView] = useState<RequestView>('open')
  const [market, setMarket] = useState<MarketFilter>('all')
  const [selected, setSelected] = useState<AlaeshRequestCardData | null>(null)
  const [responders, setResponders] = useState<AlaeshResponder[]>([])
  const [respondersLoading, setRespondersLoading] = useState(false)
  const [selectedResponseId, setSelectedResponseId] = useState<string | null>(null)
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null)
  const [convertingId, setConvertingId] = useState<string | null>(null)
  const [increasingId, setIncreasingId] = useState<string | null>(null)
  const [republishingId, setRepublishingId] = useState<string | null>(null)
  const n = (value: number) => formatNumber(value, { locale })

  const requests: AlaeshRequestCardData[] = listings.map((listing) =>
    toAlaeshCardData(listing, locale, {
      category: formatListingCategory(listing, (key) => t(key)),
      publishedLabel: t('card.publishedOn', {
        date: formatListingPublished(listing, locale),
      }),
      timeframeLabel: formatListingTimeframe(listing, locale),
    }),
  )

  const results = requests.filter(
    (request) =>
      (view === 'open' ? request.state === 'open' : request.state !== 'open') &&
      (market === 'all' || request.market === market),
  )

  const mockAction = (action: string) => {
    if (action.startsWith('/')) {
      router.push(action)
      return
    }
    toast.add({ title: t(`feedback.${action}`) })
  }

  const openRequest = async (request: AlaeshRequestCardData) => {
    setSelected(request)
    setResponders([])
    setSelectedResponseId(null)
    if (request.replies === 0) return

    setRespondersLoading(true)
    try {
      const response = await alaeshApi.responses(request.id, { limit: 50 })
      setResponders(response.data.items)
      const firstOpen = response.data.items.find((item) => !item.selected)
      setSelectedResponseId(firstOpen?.responseId ?? response.data.items[0]?.responseId ?? null)
    } catch {
      toast.add({ title: t('feedback.loadFailed'), type: 'error' })
    } finally {
      setRespondersLoading(false)
    }
  }

  const increaseValue = async (request: AlaeshRequestCardData) => {
    if (increasingId) return
    const listing = listings.find((item) => item.listingId === request.id)
    if (!listing) return
    const isHuman =
      listing.requestType === 'human_service' ||
      (!listing.requestType && listing.category === 'human_service')
    const hours = listing.expectedHours ?? 1
    const rate = listing.hourlyRate ?? 1
    setIncreasingId(request.id)
    try {
      await alaeshApi.update(
        request.id,
        isHuman
          ? { expectedHours: hours + 1, hourlyRate: rate, offeredValue: (hours + 1) * rate }
          : {
              offeredValue:
                Number(listing.offeredValue ?? 0) +
                Math.max(1, Math.ceil(Number(listing.offeredValue ?? 0) * 0.1)),
            },
      )
      toast.add({ title: t('create.updated') })
      router.refresh()
    } catch {
      toast.add({ title: t('feedback.actionFailed'), type: 'error' })
    } finally {
      setIncreasingId(null)
    }
  }

  const withdraw = async (request: AlaeshRequestCardData) => {
    if (withdrawingId) return
    setWithdrawingId(request.id)
    try {
      await alaeshApi.withdraw(request.id)
      toast.add({ title: t('feedback.withdrawn') })
      router.refresh()
    } catch {
      toast.add({ title: t('feedback.actionFailed'), type: 'error' })
    } finally {
      setWithdrawingId(null)
    }
  }

  const republish = async (request: AlaeshRequestCardData) => {
    if (republishingId) return
    setRepublishingId(request.id)
    try {
      await alaeshApi.republish(request.id)
      toast.add({ title: t('feedback.republished') })
      router.refresh()
    } catch {
      toast.add({ title: t('feedback.actionFailed'), type: 'error' })
    } finally {
      setRepublishingId(null)
    }
  }

  const convert = async (responseId: string) => {
    if (!selected || convertingId) return
    setConvertingId(responseId)
    try {
      const result = await alaeshApi.convert(selected.id, responseId)
      toast.add({ title: t('feedback.converted') })
      setSelected(null)
      if (result.conversationId) {
        router.push(`/maktab/messages/${result.conversationId}`)
      } else {
        router.refresh()
      }
    } catch {
      toast.add({ title: t('feedback.actionFailed'), type: 'error' })
    } finally {
      setConvertingId(null)
    }
  }

  return (
    <>
      <AlaeshHeader page="myPosts" />

      <section className="mb-5.5 rounded-panel border-[3px] border-ink bg-surface px-5.5 py-5 shadow-[6px_6px_0] shadow-ink">
        <FilterRow
          label={t('myPosts.status')}
          options={['open', 'history']}
          value={view}
          getLabel={(option) => t(`myPosts.states.${option}`)}
          onChange={(option) => setView(option as RequestView)}
        />
        <FilterRow
          label={t('myPosts.market')}
          options={['all', 'namliya', 'khalis']}
          value={market}
          getLabel={(option) => t(`myPosts.markets.${option}`)}
          onChange={(option) => setMarket(option as MarketFilter)}
          divided
        />
      </section>

      <div className="mb-4.5 flex flex-wrap items-center gap-3 font-body text-base font-semibold text-soft">
        <Image src={TargetIcon} alt="" className="size-7.5" />
        <span>
          <strong className="font-display text-[22px] font-normal text-ink">
            {n(results.length)}
          </strong>{' '}
          {t(`myPosts.resultSummary.${view}`)}
          {market !== 'all' && ` — ${t(`myPosts.markets.${market}`)}`}
        </span>
      </div>

      {results.length ? (
        <div className="grid gap-5 min-[761px]:grid-cols-2">
          {results.map((request) => (
            <AlaeshRequestCard
              key={`${request.id}-${request.state}`}
              request={request}
              mode="mine"
              onExpand={openRequest}
              onMockAction={mockAction}
              onWithdraw={withdraw}
              onIncreaseValue={increaseValue}
              onRepublish={republish}
              withdrawing={withdrawingId === request.id}
              increasing={increasingId === request.id}
              republishing={republishingId === request.id}
            />
          ))}
        </div>
      ) : (
        <section className="rounded-panel border-[3px] border-dashed border-ink bg-surface px-6 py-11 text-center">
          <Image src={LanternIcon} alt="" className="mx-auto mb-3.5 h-20 w-auto" />
          <h2 className="font-display text-[26px]">{t('myPosts.emptyTitle')}</h2>
          <p className="mt-2 font-body text-base/[1.9] font-medium text-soft">
            {t('myPosts.emptyBody')}
          </p>
        </section>
      )}

      <AlaeshRequestDialog
        request={selected}
        mode="mine"
        responders={responders}
        respondersLoading={respondersLoading}
        selectedResponseId={selectedResponseId}
        convertingId={convertingId}
        onOpenChange={(open) => !open && setSelected(null)}
        onSelectResponse={setSelectedResponseId}
        onChooseProvider={convert}
      />
    </>
  )
}

function FilterRow({
  label,
  options,
  value,
  getLabel,
  onChange,
  divided = false,
}: {
  label: string
  options: string[]
  value: string
  getLabel: (option: string) => string
  onChange: (option: string) => void
  divided?: boolean
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-3',
        divided && 'mt-3.5 border-t-[2.5px] border-dashed border-ink/25 pt-3.5',
      )}
    >
      <span className="w-19 shrink-0 font-display text-lg text-soft">{label}</span>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              'rounded-full border-[2.5px] border-ink bg-paper px-5 py-2.25 font-body text-[15px] font-extrabold text-ink hover:bg-gold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue',
              value === option && 'bg-ink text-surface hover:bg-ink',
            )}
          >
            {getLabel(option)}
          </button>
        ))}
      </div>
    </div>
  )
}
