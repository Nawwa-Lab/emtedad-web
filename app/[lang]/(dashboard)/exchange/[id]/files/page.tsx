import { conversationsServerApi } from '@/services/conversations/server'
import { unstable_rethrow } from 'next/navigation'
import { FilesList } from './files-list'

export default async function FilesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const res = await conversationsServerApi.exchangeFiles(id, { limit: 20 }).catch((error) => {
    unstable_rethrow(error)
    return null
  })

  return <FilesList initialFiles={res?.data.items ?? []} initialPage={res?.data.page ?? null} />
}
