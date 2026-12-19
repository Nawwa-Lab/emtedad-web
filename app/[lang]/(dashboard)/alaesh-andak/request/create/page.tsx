import { alaeshServerApi } from '@/services/alaesh/server'
import { ApiError } from '@/services/http'
import { AlaeshRequestForm } from '@/components/AlaeshRequestForm'
import { notFound } from 'next/navigation'

export default async function CreateAlaeshRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>
}) {
  const { id } = await searchParams
  if (!id) return <AlaeshRequestForm />

  let listing
  try {
    listing = (await alaeshServerApi.detail(String(id))).data
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 403)) notFound()
    throw error
  }

  if (!listing.own) notFound()
  return <AlaeshRequestForm listing={listing} />
}
