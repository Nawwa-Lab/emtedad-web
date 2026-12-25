import { alaeshServerApi } from '@/services/alaesh/server'
import { orNotFound } from '@/services/http/or-not-found'
import { AlaeshRequestForm } from '@/components/AlaeshRequestForm'
import { notFound } from 'next/navigation'

export default async function CreateAlaeshRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>
}) {
  const { id } = await searchParams
  if (!id) return <AlaeshRequestForm />

  const listing = (await orNotFound(alaeshServerApi.detail(String(id)))).data

  if (!listing.own) notFound()
  return <AlaeshRequestForm listing={listing} />
}
