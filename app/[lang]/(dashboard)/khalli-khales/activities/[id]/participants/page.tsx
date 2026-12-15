import { khalliServerApi } from '@/services/khalli/server'
import { getTranslations } from 'next-intl/server'
import { ParticipantsView } from './view'

export default async function ParticipantsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [tParticipants, detailRes, participantsRes] = await Promise.all([
    getTranslations('khalliKhalesParticipants'),
    khalliServerApi.offerDetail(id),
    khalliServerApi.participants(id),
  ])

  const offer = detailRes.data
  const participants = participantsRes.data.items

  return (
    <ParticipantsView
      activityId={id}
      activityTitle={offer.title}
      providerInitial={Array.from(offer.provider?.name ?? '—')[0]}
      capacity={offer.capacity}
      participants={participants}
    />
  )
}
