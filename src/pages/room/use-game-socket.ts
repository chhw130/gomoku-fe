import { useCallback, useEffect, useRef, useState } from 'react'
import { type ChatEntry, type ClientMessage, type Color, COLOR_LABEL, type PlayerState, type ServerMessage } from './game-message'

export type ConnectionStatus = 'connecting' | 'open' | 'closed'

const TYPING_TIMEOUT_MS = 5000

function notice(text: string): ChatEntry {
  return { kind: 'notice', text, sentAt: new Date().toISOString() }
}

export function useGameSocket(roomId: string) {
  const socketRef = useRef<WebSocket | null>(null)
  const meRef = useRef<Color | null>(null)
  const [status, setStatus] = useState<ConnectionStatus>('connecting')
  const [closeCode, setCloseCode] = useState<number | null>(null)
  const [me, setMe] = useState<Color | null>(null)
  const [players, setPlayers] = useState<PlayerState[]>([])
  const [startedColor, setStartedColor] = useState<Color | null>(null)
  const [entries, setEntries] = useState<ChatEntry[]>([])
  const [error, setError] = useState<string | null>(null)
  const [opponentTyping, setOpponentTyping] = useState<Color | null>(null)

  useEffect(() => {
    const append = (entry: ChatEntry) => setEntries((prev) => [...prev, entry])
    let typingTimer: ReturnType<typeof setTimeout> | undefined
    const stopOpponentTyping = () => {
      clearTimeout(typingTimer)
      setOpponentTyping(null)
    }

    const handleMessage = (message: ServerMessage) => {
      switch (message.type) {
        case 'ROOM_STATE':
          meRef.current = message.me
          setMe(message.me)
          setPlayers(message.players)
          break
        case 'JOINED':
          append(
            notice(
              message.color === meRef.current
                ? `${COLOR_LABEL[message.color]} 자리로 입장했습니다.`
                : `상대가 ${COLOR_LABEL[message.color]} 자리로 들어왔습니다.`,
            ),
          )
          break
        case 'LEFT':
          stopOpponentTyping()
          append(notice('상대가 나갔습니다.'))
          break
        case 'TYPING':
          clearTimeout(typingTimer)
          if (message.typing) {
            setOpponentTyping(message.color)
            typingTimer = setTimeout(() => setOpponentTyping(null), TYPING_TIMEOUT_MS)
          } else {
            setOpponentTyping(null)
          }
          break
        case 'CHAT':
          if (message.from !== meRef.current) {
            stopOpponentTyping()
          }
          append({ kind: 'chat', from: message.from, text: message.text, sentAt: message.sentAt })
          break
        case 'START':
          setStartedColor(message.color)
          append(notice(`대국이 시작됐습니다. 당신은 ${COLOR_LABEL[message.color]}입니다.`))
          break
        case 'ERROR':
          setError(message.message)
          break
      }
    }

    let socket: WebSocket | null = null
    const timer = setTimeout(() => {
      const protocol = location.protocol === 'https:' ? 'wss' : 'ws'
      socket = new WebSocket(`${protocol}://${location.host}/ws/rooms/${roomId}`)
      socketRef.current = socket
      socket.onopen = () => setStatus('open')
      socket.onclose = (event) => {
        setStatus('closed')
        setCloseCode(event.code)
        if (meRef.current) {
          append(notice('연결이 끊겼습니다.'))
        }
      }
      socket.onmessage = (event) => handleMessage(JSON.parse(event.data) as ServerMessage)
    })

    return () => {
      clearTimeout(timer)
      clearTimeout(typingTimer)
      if (socket) {
        socket.onopen = null
        socket.onclose = null
        socket.onmessage = null
        socket.close()
      }
    }
  }, [roomId])

  const send = useCallback((message: ClientMessage) => {
    const socket = socketRef.current
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message))
    }
  }, [])

  const setReady = useCallback((ready: boolean) => send({ type: 'READY', ready }), [send])

  const setTyping = useCallback((typing: boolean) => send({ type: 'TYPING', typing }), [send])

  const sendChat = useCallback(
    (text: string) => {
      setError(null)
      send({ type: 'CHAT', text })
    },
    [send],
  )

  return { status, closeCode, me, players, startedColor, entries, error, opponentTyping, setReady, sendChat, setTyping }
}
