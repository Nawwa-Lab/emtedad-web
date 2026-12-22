'use client'

import { EmptyState } from '@/components/ui/empty-state'
import { buttonVariants } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import StarIcon from '@/icons/star.svg'
import { ratingsApi } from '@/services/ratings/api'
import { PROVIDER_CRITERIA, RECIPIENT_CRITERIA } from '@/services/ratings/types'
import { ApiError } from '@/services/http/error'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useExchange } from '../layout'
import { ExchangeRatingForm } from './rating-form'

export type ExchangeRatingData = {
  exchangeId: string
  ratedRole: 'provider' | 'recipient'
  counterpartyName: string
  counterpartyHref: string
  value: number
  closedOn: string | null
  criteria: readonly string[]
}

type State =
  | { kind: 'loading' }
  | { kind: 'form'; data: ExchangeRatingData }
  | { kind: 'rated' }
  | { kind: 'unavailable' }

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

export default function ExchangeRatingPage() {
  const { id, summary, exchange } = useExchange()
  const t = useTranslations('exchangeRating')
  const [state, setState] = useState<State>({ kind: 'loading' })

  useEffect(() => {
    if (!summary) return

    ratingsApi
      .validate(id)
      .then((eligible) => {
        const cp = resolveCounterparty(eligible.evaluatedEntityId, summary)
        const ratedRole = eligible.direction === 'recipient_to_provider' ? 'provider' : 'recipient'
        const closedOn =
          exchange?.delivery.items.find((e) => e.kind === 'released')?.createdAt ?? null
        setState({
          kind: 'form',
          data: {
            exchangeId: id,
            ratedRole,
            counterpartyName: cp.name,
            counterpartyHref: cp.href,
            value: summary.shahamhamValue,
            closedOn,
            criteria: ratedRole === 'provider' ? PROVIDER_CRITERIA : RECIPIENT_CRITERIA,
          },
        })
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 409 && err.message.includes('already')) {
          setState({ kind: 'rated' })
        } else {
          setState({ kind: 'unavailable' })
        }
      })
  }, [id, summary, exchange])

  if (!summary) return null

  if (state.kind === 'loading') {
    return <p className="py-12 text-center font-body text-[15px] text-soft">{t('loading')}</p>
  }

  if (state.kind === 'form') {
    return <ExchangeRatingForm data={state.data} onSubmitted={() => setState({ kind: 'rated' })} />
  }

  const isRated = state.kind === 'rated'

  return (
    <EmptyState
      icon={StarIcon}
      title={isRated ? t('alreadyRated.title') : t('unavailable.title')}
      description={isRated ? t('alreadyRated.body') : t('unavailable.body')}
      action={
        <Link
          href={`/exchange/${id}/conversation`}
          className={buttonVariants({ variant: 'outline', shape: 'round' })}
        >
          {t('backToExchange')}
        </Link>
      }
    />
  )
}
