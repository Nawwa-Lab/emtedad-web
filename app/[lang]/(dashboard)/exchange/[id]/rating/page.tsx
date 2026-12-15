import { notFound } from 'next/navigation'
import { findExchangeRating } from './data'
import { ExchangeRatingForm } from './rating-form'

export default async function ExchangeRatingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const exchange = findExchangeRating(id)

  if (!exchange) notFound()

  return <ExchangeRatingForm exchange={exchange} />
}
