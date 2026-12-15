import type { KhalliOfferDetail } from '@/services/khalli'
import { khalliServerApi } from '@/services/khalli/server'
import { EditOfferView } from './view'

export default async function EditOfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const response = await khalliServerApi.offerDetail(id)

  return <EditOfferView offer={response.data} />
}
