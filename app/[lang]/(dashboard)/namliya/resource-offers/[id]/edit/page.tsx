import { namlyaServerApi } from '@/services/namlya/server'
import { orNotFound } from '@/services/http/or-not-found'
import { notFound } from 'next/navigation'
import { EditOfferForm } from './form'

export default async function EditResourceOfferPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const detail = await orNotFound(namlyaServerApi.detail(id))

  if (!detail.data.canEdit) notFound()

  return <EditOfferForm offer={detail.data} backHref="/namliya/my-offers" />
}
