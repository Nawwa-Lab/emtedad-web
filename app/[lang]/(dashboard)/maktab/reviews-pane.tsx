'use client'

import { StatusBadge } from '@/components/StatusBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import HandIcon from '@/icons/hand.svg'
import StarIcon from '@/icons/star.svg'
import { useEntityRatingQuery, useEntityReviewsQuery } from '@/services/ratings/queries'
import type { Review } from '@/services/ratings/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'

type RatingSideKey = 'provider' | 'recipient'

export function ReviewsPane({ sides }: { sides: RatingSideKey[] }) {
  const t = useTranslations('maktabReviews')
  const tBadges = useTranslations('global.badges')
  const locale = useLocale()
  const { user } = useUser()
  const rating = useEntityRatingQuery(user?.uuid ?? '')
  const reviews = useEntityReviewsQuery(user?.uuid ?? '')

  const failed = [rating, reviews].filter((query) => query.isError && !query.data)
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(value))

  // Community members get a 403 on other people's member profiles.
  const evaluatorHref = (review: Review) => {
    if (review.evaluatorType === 'organization') return `/organization/${review.evaluatorEntityId}`
    if (review.evaluatorType === 'user' && user?.role !== 'community_member')
      return `/member/${review.evaluatorEntityId}`
    return null
  }

  return (
    <div>
      {(rating.isLoading || reviews.isLoading) && (
        <p role="status" className="py-6 text-center font-body text-[14px] font-semibold text-soft">
          {t('loading')}
        </p>
      )}

      {rating.data && (
        <div className="mb-5 grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
          {sides.map((side) => {
            const badge = rating.data[side].overallIndex
            return (
              <div
                key={side}
                className="rounded-panel border-3 border-ink bg-surface p-[22px_24px] text-center shadow-[5px_5px_0] shadow-ink"
              >
                <span className="font-body text-[13.5px] font-extrabold text-soft">{t(side)}</span>
                <span className="mt-2.5 block font-display text-[32px]/[1.2]">
                  {tBadges(badge ?? 'unrated')}
                </span>
                <div
                  className={cn(
                    'mx-auto mt-[14px] grid size-[54px] place-items-center overflow-hidden',
                    !badge && 'opacity-30',
                  )}
                >
                  <Image
                    src={badge === 'pro' ? HandIcon : StarIcon}
                    alt=""
                    className="max-h-full max-w-full"
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {reviews.data?.length === 0 && (
        <EmptyState icon={StarIcon} title={t('empty')} description={t('emptyDescription')} />
      )}
      {reviews.data?.map((review) => {
        const name = review.evaluatorName || t('unknownReviewer')
        const href = evaluatorHref(review)
        const nameClass = 'border-b-[2.5px] border-red pb-[1px]'
        return (
          <article
            key={review.reviewId}
            className="mb-[13px] flex items-start gap-[14px] rounded-card border-[2.5px] border-ink bg-surface p-[16px_19px]"
          >
            <Avatar className="size-11" effect="flat">
              <AvatarImage src={review.profilePhotoUrl ?? review.logoUrl ?? ''} alt="" />
              <AvatarFallback className="text-[19px]">{name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <b className="font-body text-[15.5px]/[1.45] font-extrabold">
                  {href ? (
                    <Link href={href} className={cn(nameClass, 'hover:text-red')}>
                      {name}
                    </Link>
                  ) : (
                    <span className={nameClass}>{name}</span>
                  )}
                </b>
                <StatusBadge rating={review.badge} shape="pill" />
              </div>
              <p className="font-body mt-[5px] text-[14.5px]/[1.8] font-medium text-soft">
                «{review.content}»
              </p>
              <time
                dateTime={review.createdAt}
                className="font-body mt-2 block text-[12.5px] font-semibold text-soft"
              >
                {formatDate(review.createdAt)}
              </time>
            </div>
          </article>
        )
      })}

      {failed.length > 0 && (
        <EmptyState
          icon={StarIcon}
          title={t('errorTitle')}
          description={t('errorDescription')}
          action={
            <Button type="button" onClick={() => failed.forEach((query) => void query.refetch())}>
              {t('retry')}
            </Button>
          }
        />
      )}
    </div>
  )
}
