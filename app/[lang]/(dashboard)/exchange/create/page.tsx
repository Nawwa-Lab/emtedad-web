import { orNotFound } from '@/services/http/or-not-found'
import { orNull } from '@/services/http/or-null'
import { khalliServerApi } from '@/services/khalli/server'
import { namlyaServerApi } from '@/services/namlya/server'
import { workspaceServerApi } from '@/services/workspace/server'
import { notFound } from 'next/navigation'
import { CreateRequestView } from './view'

export default async function CreateRequestPage({
  searchParams,
}: PageProps<'/[lang]/exchange/create'>) {
  const { offerId, market: marketParam } = await searchParams
  if (typeof offerId !== 'string' || !offerId) notFound()

  const market = marketParam === 'khalli_khales' ? 'khalli_khales' : 'namlya'
  const [{ data: offer }, balance] = await Promise.all([
    orNotFound<{ data: Parameters<typeof CreateRequestView>[0]['offer'] }>(
      market === 'khalli_khales'
        ? khalliServerApi.offerDetail(offerId)
        : namlyaServerApi.detail(offerId),
    ),
    orNull(workspaceServerApi.getShahamhamBalance()),
  ])

  return (
    <CreateRequestView
      key={offerId}
      offer={offer}
      market={market}
      balance={balance?.data?.postedBalance ?? null}
    />
  )
}
