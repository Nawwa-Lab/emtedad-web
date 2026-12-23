'use client'
import { useState } from 'react'
import { ServiceCard } from '@/components/ServicesCard'
import { EmptyState } from '@/components/ui/empty-state'
import type { ResourceOfferCard } from '@/services/namlya'
import { Input } from '@/components/ui/input'
import CirclesIcon from '@/icons/circles.svg'

type Card = ResourceOfferCard & { offerId: string; initialSaved: boolean }

export default function NamliyaResourceOffersView({ cards }: { cards: Card[] }) {
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()

  const filteredCards = cards.filter((card) =>
    [card.title, card.desc, card.category, card.providerName].join(' ').toLowerCase().includes(q),
  )

  return (
    <>
      <div className="flex gap-3 flex-wrap mb-4.5">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث في الخدمات البشريه…"
          className="flex-1 min-w-55 bg-surface rounded-full border-[2.5px] border-ink py-3.25 px-6.5 font-body font-semibold text-[16px] text-ink shadow-ink shadow-[3px_3px_0_var(--ink)]"
        />
      </div>

      {filteredCards.length === 0 ? (
        <EmptyState icon={CirclesIcon} title="لا توجد نتائج" description="جرّب كلمات بحث مختلفة" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          {filteredCards.map((card) => (
            <ServiceCard
              key={card.offerId}
              category={card.category}
              title={card.title}
              desc={card.desc}
              providerName={card.providerName}
              providerRate={card.providerRate}
              price={card.price}
              detail={card.detail}
              showStatusBadge={true}
              showSaveButton
              offerId={card.offerId}
              initialSaved={card.initialSaved}
              ctaHref={`/namliya/resource-offers/${card.offerId}`}
            />
          ))}
        </div>
      )}
    </>
  )
}
