import { khalliServerApi } from '@/services/khalli/server'
import { orNotFound } from '@/services/http/or-not-found'
import { notFound } from 'next/navigation'
import { EditOfferView } from './view'

export default async function EditOfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const response = await orNotFound(khalliServerApi.offerDetail(id))

  if (!response.data.canEdit) notFound()

  return <EditOfferView offer={response.data} />
}
