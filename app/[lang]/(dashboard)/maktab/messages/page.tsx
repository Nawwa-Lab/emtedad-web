import { MaktabOfficeNav } from '@/components/MaktabOfficeNav'
import { workspaceServerApi } from '@/services/workspace/server'
import { MessagesList } from './messages-list'

export default async function MessagesPage() {
  const res = await workspaceServerApi.getConversations({ limit: 50 }).catch(() => null)

  return (
    <MessagesList initialItems={res?.data?.items ?? []} initialPage={res?.data?.page ?? null}>
      <MaktabOfficeNav active="messages" className="mt-5 mb-[22px]" />
    </MessagesList>
  )
}
