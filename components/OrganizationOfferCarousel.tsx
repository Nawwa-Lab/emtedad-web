'use client'

import type { OrganizationListing } from '@/app/[lang]/(dashboard)/organization/[id]/catalog-listings'
import { Link } from '@/i18n/navigation'
import { ChevronLeft } from 'lucide-react'
import { OrganizationOfferCard } from './OrganizationOfferCard'
import { Button } from './ui/button'
import { Carousel } from './ui/carousel'

type Props = {
  title: string
  countLabel: string
  /** Omit when the section has no detail page to open. */
  href?: string
  listings: OrganizationListing[]
  previousLabel?: string
  nextLabel?: string
  hideActionsForEntity?: string
}

export function OrganizationOfferCarousel({
  title,
  countLabel,
  href,
  listings,
  previousLabel = 'السابق',
  nextLabel = 'التالي',
  showActions = true,
  showExpand = true,
  itemClassName = 'w-[min(86vw,380px)]',
  hideActionsForEntity,
  showMeta = true,
}: Props & {
  showActions?: boolean
  showExpand?: boolean
  itemClassName?: string
  showMeta?: boolean
}) {
  const heading = (
    <>
      <h2 className="border-b-4 border-red pb-1 font-display text-[clamp(1.75rem,3.4vw,2.375rem)] leading-none">
        {title}
      </h2>
      {href && (
        <Button variant="primary" size="icon" className="size-11.5">
          <ChevronLeft className="size-6 ltr:rotate-180" />
        </Button>
      )}
    </>
  )

  return (
    <section className="mt-9">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        {href ? (
          <Link href={href} className="inline-flex items-center gap-3 text-ink hover:text-red">
            {heading}
          </Link>
        ) : (
          <div className="inline-flex items-center gap-3 text-ink">{heading}</div>
        )}
        <span className="font-body text-[15px] font-bold text-soft">{countLabel}</span>
      </div>
      <Carousel
        ariaLabel={title}
        previousLabel={previousLabel}
        nextLabel={nextLabel}
        itemClassName={itemClassName}
      >
        {listings.map((listing) => (
          <OrganizationOfferCard
            key={listing.title}
            listing={listing}
            showAction={showActions}
            showExpand={showExpand}
            hideActionsForEntity={hideActionsForEntity}
            showMeta={showMeta}
          />
        ))}
      </Carousel>
    </section>
  )
}
