import { khalliServerApi } from '@/services/khalli/server'
import { notFound } from 'next/navigation'
import { EditOfferView } from './view'

export default async function EditOfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  let response
  try {
    response = await khalliServerApi.offerDetail(id)
  } catch {
    notFound()
  }

  if (!response.data.canEdit) notFound()

  return <EditOfferView offer={response.data} />
}
