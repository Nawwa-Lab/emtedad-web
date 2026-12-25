import type { OrganizationListing } from '@/app/[lang]/(dashboard)/organization/[id]/catalog-listings'
import { MemberSatisfactionDialog } from '@/components/MemberSatisfactionDialog'
import { OrganizationOfferCarousel } from '@/components/OrganizationOfferCarousel'
import { StatusBadge } from '@/components/StatusBadge'
import { UnauthorizedDialog } from '@/components/UnauthorizedDialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardDescription } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Link } from '@/i18n/navigation'
import HandIcon from '@/icons/hand.svg'
import MessageIcon from '@/icons/message.svg'
import { formatNumber } from '@/lib/utils/formatter'
import { ApiError } from '@/services/http'
import { orNull } from '@/services/http/or-null'
import { memberApi } from '@/services/members'
import { namlyaServerApi } from '@/services/namlya/server'
import type { Badge } from '@/services/members/types'
import type { ProfilePreviewOffer } from '@/services/namlya/types'
import { getLocale, getTranslations } from 'next-intl/server'
import { EditProfileLink, MemberHandle } from './edit-profile-link'

const MARKET_MAP: Record<string, OrganizationListing['market']> = {
  namlya: 'namliya',
  khalli_khales: 'khalli',
}

type OrgMeta = { owner: string; ownerAvatarUrl?: string; badge?: Badge | null }

function previewToListing(
  offer: Pick<
    ProfilePreviewOffer,
    'offerId' | 'providerId' | 'title' | 'description' | 'market' | 'shahamhamValue' | 'tags'
  > & { kind: string },
  meta: OrgMeta | null,
): OrganizationListing {
  return {
    id: offer.offerId,
    providerId: offer.providerId,
    title: offer.title,
    category: offer.tags[0]?.name ?? '',
    description: offer.description ?? '',
    owner: meta?.owner ?? '',
    ownerAvatarUrl: meta?.ownerAvatarUrl,
    badge: meta?.badge,
    market: MARKET_MAP[offer.market] ?? 'namliya',
    price: offer.shahamhamValue,
    kind: offer.kind === 'human_service' ? 'service' : 'resource',
  }
}

export default async function MemberProfilePage({ params }: PageProps<'/[lang]/member/[id]'>) {
  const { id } = await params
  const locale = await getLocale()
  const t = await getTranslations('memberProfile')

  let response: Awaited<ReturnType<typeof memberApi.getPublicProfile>>
  try {
    response = await memberApi.getPublicProfile(id)
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return <UnauthorizedDialog />
    throw error
  }
  const { member, offers, reviews, satisfaction } = response.data

  const organization = member.organization
  const name = member.name || t('fallbackName')
  const skills = [...(member.skills ?? []), ...(member.areasOfExpertise ?? [])]
  const isOrgRole =
    !!organization && ['org_admin', 'team_worker', 'emtedad_admin'].includes(member.role ?? '')
  const orgMeta: OrgMeta | null = isOrgRole
    ? {
        owner: organization.legalName,
        ownerAvatarUrl: organization.logoUrl ?? undefined,
        badge: satisfaction?.overallIndex ?? undefined,
      }
    : null
  const toListing = (offer: Parameters<typeof previewToListing>[0]) =>
    previewToListing(offer, orgMeta)

  let offerListings = organization ? [] : (offers?.items ?? []).map(toListing)
  if (organization) {
    // Without the marketplace the profile still shows, with an empty offers section.
    const previews = await orNull(
      namlyaServerApi.profilePreviews(organization.organizationId, member.accountId),
    )
    offerListings = (previews?.memberOffers?.items ?? []).map(toListing)
  }
  const reviewItems = reviews?.items ?? []
  const reviewsTotal = reviews?.total ?? 0

  const formatReviewDate = (value: string) =>
    new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(new Date(value))

  return (
    <div className="w-full pb-10">
      <div className="mb-4 flex justify-end">
        <EditProfileLink memberId={id} />
      </div>

      <section className="flex flex-wrap items-start gap-[26px] rounded-panel border-3 border-ink bg-surface px-[30px] py-7 shadow-[7px_7px_0_#1A1714]">
        <Avatar
          color="gold"
          size="xl"
          effect="3d"
          className="size-33 border-3 shadow-[5px_5px_0_#1A1714]"
        >
          <AvatarImage src={member.profilePhotoUrl ?? ''} alt={name} />
          <AvatarFallback className="font-display text-6xl">{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="min-w-62 flex-1">
          <div className="flex flex-wrap items-center gap-3.5">
            <h1 className="font-display text-[clamp(2.25rem,4.6vw,3.125rem)] leading-[1.12]">
              {name}
            </h1>
            {satisfaction && (
              <MemberSatisfactionDialog
                satisfaction={satisfaction}
                satisfactionHref={
                  organization
                    ? `/organization/${organization.organizationId}/satisfaction`
                    : undefined
                }
              />
            )}
            {organization && (
              <Link
                href={`/organization/${organization.organizationId}`}
                className="inline-flex items-center gap-2.5 rounded-full border-[2.5px] border-ink bg-paper py-[7px] ps-2 pe-4 font-body text-[15px] font-bold hover:bg-gold"
              >
                <Avatar color="paper" size="sm" effect="flat">
                  <AvatarImage src={organization.logoUrl ?? ''} alt={organization.legalName} />
                  <AvatarFallback>{organization.legalName.charAt(0)}</AvatarFallback>
                </Avatar>
                {organization.legalName}
              </Link>
            )}
          </div>
          <MemberHandle memberId={id} />

          {member.headline && (
            <p className="mt-2 font-body text-sm font-semibold text-soft">{member.headline}</p>
          )}
          <p className="mt-3.5 max-w-[650px] font-body text-[17px] font-medium leading-[2] text-soft">
            {member.bio || t('fallbackBio')}
          </p>
          {skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2.25">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border-[2.5px] border-ink bg-paper px-[17px] py-2 font-body text-[14.5px] font-bold"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {offerListings.length > 0 ? (
        <OrganizationOfferCarousel
          title={t('servicesTitle')}
          countLabel={t('servicesCount', {
            count: formatNumber(
              organization ? offerListings.length : (offers?.total ?? offerListings.length),
              { locale },
            ),
          })}
          href={
            organization ? `/organization/${organization.organizationId}/human-services` : undefined
          }
          listings={offerListings}
          showExpand={false}
          hideActionsForEntity={id}
          showMeta={isOrgRole}
          itemClassName="w-[clamp(290px,31%,370px)] max-[560px]:w-[86%]"
        />
      ) : (
        <div className="mt-9">
          <EmptyState icon={HandIcon} title={t('servicesTitle')} description={t('noServices')} />
        </div>
      )}

      <section id="reviews" className="mt-8">
        {reviewItems.length === 0 ? (
          <EmptyState icon={MessageIcon} title={t('reviews')} description={t('noReviews')} />
        ) : (
          <>
            <div className="mb-4 flex items-baseline gap-3.5">
              <h2 className="font-display text-3xl">{t('reviews')}</h2>
              <span className="font-body text-[15px] font-semibold text-soft">
                {t('reviewsCount', {
                  shown: formatNumber(reviewItems.length, { locale }),
                  total: formatNumber(reviewsTotal, { locale }),
                })}
              </span>
            </div>
            <div className="grid gap-4.5 min-[901px]:grid-cols-2">
              {reviewItems.map((review) => (
                <Card
                  key={review.reviewId}
                  effect="flat"
                  className="p-6 shadow-[5px_5px_0_#1A1714]"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <Avatar className="size-11 bg-gold">
                      <AvatarImage
                        src={review.profilePhotoUrl ?? review.logoUrl ?? ''}
                        alt={review.evaluatorName}
                      />
                      <AvatarFallback>{review.evaluatorName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <strong className="min-w-30 flex-1 font-display text-[21px] leading-none">
                      {review.evaluatorName}
                    </strong>
                    <StatusBadge rating={review.badge} shape="pill" />
                    <p className="w-full font-body text-[13.5px] font-semibold text-soft">
                      {review.exchangeTitle
                        ? t('reviewAfter', {
                            title: review.exchangeTitle,
                            date: formatReviewDate(review.createdAt),
                          })
                        : formatReviewDate(review.createdAt)}
                    </p>
                  </div>
                  <CardDescription className="mb-0 mt-3 text-[16.5px] leading-[2] text-ink">
                    {review.content}
                  </CardDescription>
                </Card>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
