import { alaeshServerApi } from '@/services/alaesh/server'
import { ApiError } from '@/services/http'
import { notFound } from 'next/navigation'
import { AlaeshRequestDetailView } from './view'

export default async function AlaeshRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  let listing
  try {
    listing = (await alaeshServerApi.detail(id)).data
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 403)) notFound()
    throw error
  }

  const responses = listing.own
    ? (await alaeshServerApi.responses(id, { limit: 50 })).data.items
    : []

  return <AlaeshRequestDetailView listing={listing} responses={responses} />
}
