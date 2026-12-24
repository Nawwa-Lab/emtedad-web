import { buttonVariants } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Link } from '@/i18n/navigation'
import StarIcon from '@/icons/star.svg'
import { ApiError } from '@/services/http/error'
import { ratingsServerApi } from '@/services/ratings/server'
import { PROVIDER_CRITERIA, RECIPIENT_CRITERIA } from '@/services/ratings/types'
import { getTranslations } from 'next-intl/server'
import { unstable_rethrow } from 'next/navigation'
import { getExchangeData } from '../_components/exchange-data'
import { ExchangeRatingForm } from './rating-form'

function resolveCounterparty(
  evaluatedEntityId: string,
  summary: {
    provider: { id: string; name: string }
    recipient: { id: string; name: string }
    assignedWorker: { id: string; name: string } | null
  },
) {
  if (summary.assignedWorker?.id === evaluatedEntityId) {
    return { name: summary.assignedWorker.name ?? '', href: `/member/${evaluatedEntityId}` }
  }
  if (summary.provider.id === evaluatedEntityId) {
    return { name: summary.provider.name ?? '', href: `/organization/${evaluatedEntityId}` }
  }
  if (summary.recipient.id === evaluatedEntityId) {
    return { name: summary.recipient.name ?? '', href: `/organization/${evaluatedEntityId}` }
  }
  // shortcut: summary has no entity type, so non-worker parties link to /organization; switch when ExchangeSummary exposes it
  return { name: '', href: `/organization/${evaluatedEntityId}` }
}

export default async function ExchangeRatingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [data, t] = await Promise.all([getExchangeData(id), getTranslations('exchangeRating')])
  const summary = data?.summary
  if (!summary) return null

  const result = await ratingsServerApi
    .validate(id)
    .then((eligible) => ({ eligible, isRated: false }))
    .catch((err) => {
      unstable_rethrow(err)
      const isRated =
        err instanceof ApiError && err.status === 409 && err.message.includes('already')
      return { eligible: null, isRated }
    })
  const { eligible, isRated } = result

  if (eligible) {
    const cp = resolveCounterparty(eligible.evaluatedEntityId, summary)
    const ratedRole = eligible.direction === 'recipient_to_provider' ? 'provider' : 'recipient'
    const closedOn =
      data.exchange?.delivery.items.find((e) => e.kind === 'released')?.createdAt ?? null
    return (
      <ExchangeRatingForm
        data={{
          exchangeId: id,
          ratedRole,
          counterpartyName: cp.name,
          counterpartyHref: cp.href,
          value: summary.shahamhamValue,
          closedOn,
          criteria: ratedRole === 'provider' ? PROVIDER_CRITERIA : RECIPIENT_CRITERIA,
        }}
      />
    )
  }

  return (
    <EmptyState
      icon={StarIcon}
      title={isRated ? t('alreadyRated.title') : t('unavailable.title')}
      description={isRated ? t('alreadyRated.body') : t('unavailable.body')}
      action={
        <Link
          href={`/exchange/${id}/chat`}
          className={buttonVariants({ variant: 'outline', shape: 'round' })}
        >
          {t('backToExchange')}
        </Link>
      }
    />
  )
}
