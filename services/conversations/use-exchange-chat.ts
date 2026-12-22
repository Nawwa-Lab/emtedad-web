'use client'

import { useUser } from '@/contexts/UserContext'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { MessageView } from '@/services/workspace/types'

type ChatFrame =
  | { type: 'ready' }
  | { type: 'joined'; requestId?: string; conversationId: string; thread: unknown }
  | { type: 'ack'; requestId?: string; message: MessageView }
  | { type: 'message'; conversationId: string; message: MessageView }
  | { type: 'read'; requestId?: string; conversationId: string; position: unknown }
  | { type: 'left'; conversationId: string }
  | { type: 'error'; requestId?: string; status: number }

export type ExchangeChatState = {
  messages: MessageView[]
  isConnected: boolean
  isJoining: boolean
  sendMessage: (body: string) => void
  markRead: (sequence: string) => void
}

function chatSocketUrl(sessionWsUrl: string) {
  if (sessionWsUrl) {
    return sessionWsUrl.replace(/\/session\/stream$/, '/exchange-chat')
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${window.location.host}/api/v1/exchange-chat`
}

export function useExchangeChat(conversationId: string | null): ExchangeChatState {
  const { sessionWsUrl } = useUser()
  const [messages, setMessages] = useState<MessageView[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const socketRef = useRef<WebSocket | null>(null)
  const conversationRef = useRef(conversationId)
  const retriesRef = useRef(0)
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    conversationRef.current = conversationId
  }, [conversationId])

  const send = useCallback((frame: object) => {
    const ws = socketRef.current
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(frame))
    }
  }, [])

  const sendMessage = useCallback(
    (body: string) => {
      if (!conversationId) return
      send({
        type: 'send',
        conversationId,
        requestId: crypto.randomUUID(),
        message: {
          clientMessageId: crypto.randomUUID(),
          kind: 'text',
          content: body,
        },
      })
    },
    [conversationId, send],
  )

  const markRead = useCallback(
    (sequence: string) => {
      if (!conversationId) return
      send({
        type: 'read',
        conversationId,
        requestId: crypto.randomUUID(),
        sequence,
      })
    },
    [conversationId, send],
  )

  useEffect(() => {
    if (!conversationId) return

    let disposed = false
    let ws: WebSocket | undefined

    const clearRetry = () => {
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current)
        retryTimerRef.current = null
      }
    }

    const scheduleReconnect = () => {
      if (disposed) return
      clearRetry()
      const delay = Math.min(1000 * 2 ** retriesRef.current, 30_000)
      retriesRef.current += 1
      retryTimerRef.current = setTimeout(connect, delay)
    }

    function connect() {
      if (disposed) return
      ws = new WebSocket(chatSocketUrl(sessionWsUrl))
      socketRef.current = ws

      ws.onopen = () => {
        if (disposed) return
        retriesRef.current = 0
      }

      ws.onmessage = (event: MessageEvent<string>) => {
        let frame: ChatFrame
        try {
          frame = JSON.parse(event.data) as ChatFrame
        } catch {
          return
        }

        switch (frame.type) {
          case 'ready':
            setIsConnected(true)
            setIsJoining(true)
            ws!.send(
              JSON.stringify({
                type: 'join',
                conversationId: conversationRef.current,
                requestId: crypto.randomUUID(),
              }),
            )
            break

          case 'joined':
            setIsJoining(false)
            break

          case 'ack':
            if (frame.message) {
              setMessages((prev) => [...prev, frame.message])
            }
            break

          case 'message':
            if (frame.conversationId === conversationRef.current && frame.message) {
              setMessages((prev) => [...prev, frame.message])
            }
            break

          case 'left':
            setMessages([])
            break

          case 'error':
            if (frame.status === 401 || frame.status === 403) {
              ws?.close()
            }
            break
        }
      }

      ws.onclose = () => {
        if (disposed) return
        socketRef.current = null
        setIsConnected(false)
        setIsJoining(false)
        scheduleReconnect()
      }

      ws.onerror = () => ws?.close()
    }

    connect()

    return () => {
      disposed = true
      clearRetry()
      if (ws) {
        ws.onclose = null
        ws.close(1000, 'Unmount')
        socketRef.current = null
      }
      setIsConnected(false)
      setIsJoining(false)
      setMessages([])
    }
  }, [conversationId, sessionWsUrl])

  return { messages, isConnected, isJoining, sendMessage, markRead }
}
