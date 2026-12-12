import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChatMessage, ClientMessage, Color, PlayerState, ServerMessage } from './game-message'

export type ConnectionStatus = 'connecting' | 'open' | 'closed'

export function useGameSocket(roomId: string) {
  const socketRef = useRef<WebSocket | null>(null)
  const [status, setStatus] = useState<ConnectionStatus>('connecting')
  const [closeCode, setCloseCode] = useState<number | null>(null)
  const [me, setMe] = useState<Color | null>(null)
  const [players, setPlayers] = useState<PlayerState[]>([])
  const [startedColor, setStartedColor] = useState<Color | null>(null)
  const [chats, setChats] = useState<ChatMessage[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const protocol = location.protocol === 'https:' ? 'wss' : 'ws'
    const socket = new WebSocket(`${protocol}://${location.host}/ws/rooms/${roomId}`)
    socketRef.current = socket

    socket.onopen = () => setStatus('open')
    socket.onclose = (event) => {
      setStatus('closed')
      setCloseCode(event.code)
    }
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data) as ServerMessage
      switch (message.type) {
        case 'ROOM_STATE':
          setMe(message.me)
          setPlayers(message.players)
          break
        case 'CHAT':
          setChats((prev) => [...prev, { from: message.from, text: message.text, sentAt: message.sentAt }])
          break
        case 'START':
          setStartedColor(message.color)
          break
        case 'ERROR':
          setError(message.message)
          break
      }
    }

    return () => {
      socket.onopen = null
      socket.onclose = null
      socket.onmessage = null
      socket.close()
    }
  }, [roomId])

  const send = useCallback((message: ClientMessage) => {
    const socket = socketRef.current
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message))
    }
  }, [])

  const setReady = useCallback((ready: boolean) => send({ type: 'READY', ready }), [send])

  const sendChat = useCallback(
    (text: string) => {
      setError(null)
      send({ type: 'CHAT', text })
    },
    [send],
  )

  return { status, closeCode, me, players, startedColor, chats, error, setReady, sendChat }
}
