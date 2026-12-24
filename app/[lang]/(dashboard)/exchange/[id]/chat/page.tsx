import { conversationsServerApi } from '@/services/conversations/server'
import { unstable_rethrow } from 'next/navigation'
import { ChatThread } from './chat-thread'

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const res = await conversationsServerApi.exchangeMessages(id, { limit: 30 }).catch((error) => {
    unstable_rethrow(error)
    return null
  })

  return (
    <ChatThread
      initialMessages={res?.data.items.slice().reverse() ?? []}
      initialPage={res?.data.page ?? null}
    />
  )
}
