import { alaeshServerApi } from '@/services/alaesh/server'
import { orNotFound } from '@/services/http/or-not-found'
import { AlaeshRequestDetailView } from './view'

export default async function AlaeshRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const listing = (await orNotFound(alaeshServerApi.detail(id))).data

  const responses = listing.own
    ? (await alaeshServerApi.responses(id, { limit: 50 })).data.items
    : []

  return <AlaeshRequestDetailView listing={listing} responses={responses} />
}
