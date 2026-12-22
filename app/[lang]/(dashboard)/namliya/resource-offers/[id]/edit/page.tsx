import { namlyaServerApi } from '@/services/namlya/server'
import { notFound } from 'next/navigation'
import { EditOfferForm } from './form'

export default async function EditResourceOfferPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  let detail
  try {
    detail = await namlyaServerApi.detail(id)
  } catch {
    notFound()
  }

  if (!detail.data.canEdit) notFound()

  return <EditOfferForm offer={detail.data} backHref="/namliya/my-offers" />
}
