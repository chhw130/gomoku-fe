import { useCallback, useEffect, useRef, useState } from 'react'
import { webSocketUrl } from '../../lib/server-url'
import { toaster } from '../../lib/toaster'
import {
  CLOSE_CODE,
  type ChatEntry,
  type ClientMessage,
  type Color,
  COLOR_LABEL,
  type GameOverReason,
  type Move,
  MOVE_ERROR_CODES,
  opposite,
  type PlayerState,
  type RoomStatus,
  type ServerMessage,
} from './game-message'
import {
  clearRoomStorage,
  getPlayerId,
  loadChatHistory,
  pruneRoomStorage,
  saveChatHistory,
} from './room-storage'

export type ConnectionStatus = 'connecting' | 'open' | 'closed'

const TYPING_TIMEOUT_MS = 5000

function notice(text: string): ChatEntry {
  return { kind: 'notice', text, sentAt: new Date().toISOString() }
}

function gameOverText(winner: Color, reason: GameOverReason, me: Color | null) {
  if (reason === 'FIVE_IN_A_ROW') {
    return winner === me
      ? '다섯 개를 이어 이겼습니다.'
      : `상대(${COLOR_LABEL[winner]})가 다섯 개를 이어 졌습니다.`
  }
  if (reason === 'RESIGNED') {
    return winner === me ? '상대가 기권해 이겼습니다.' : '기권했습니다.'
  }
  return winner === me ? '상대가 나가 기권승했습니다.' : '대국이 끝났습니다.'
}

export function useGameSocket(roomId: string) {
  const socketRef = useRef<WebSocket | null>(null)
  const meRef = useRef<Color | null>(null)
  const roomStatusRef = useRef<RoomStatus>('WAITING')
  const leavingRef = useRef(false)
  const [status, setStatus] = useState<ConnectionStatus>('connecting')
  const [closeCode, setCloseCode] = useState<number | null>(null)
  const [me, setMe] = useState<Color | null>(null)
  const [roomStatus, setRoomStatus] = useState<RoomStatus>('WAITING')
  const [winner, setWinner] = useState<Color | null>(null)
  const [players, setPlayers] = useState<PlayerState[]>([])
  const [moves, setMoves] = useState<Move[]>([])
  const [turn, setTurn] = useState<Color | null>(null)
  const [turnDeadline, setTurnDeadline] = useState<number | null>(null)
  const [finishReason, setFinishReason] = useState<GameOverReason | null>(null)
  const [entries, setEntries] = useState<ChatEntry[]>(() => {
    pruneRoomStorage()
    return loadChatHistory(roomId)
  })
  const [error, setError] = useState<string | null>(null)
  const [opponentTyping, setOpponentTyping] = useState<Color | null>(null)

  useEffect(() => {
    if (!leavingRef.current) {
      saveChatHistory(roomId, entries)
    }
  }, [roomId, entries])

  useEffect(() => {
    const append = (entry: ChatEntry) => setEntries((prev) => [...prev, entry])
    let typingTimer: ReturnType<typeof setTimeout> | undefined
    let unloading = false
    const stopOpponentTyping = () => {
      clearTimeout(typingTimer)
      setOpponentTyping(null)
    }
    const handlePageHide = () => {
      unloading = true
    }

    const handleMessage = (message: ServerMessage) => {
      switch (message.type) {
        case 'ROOM_STATE':
          meRef.current = message.me
          roomStatusRef.current = message.status
          setMe(message.me)
          setRoomStatus(message.status)
          setWinner(message.winner)
          setTurn(message.turn)
          setTurnDeadline(
            message.turnRemainingMs === null ? null : Date.now() + message.turnRemainingMs,
          )
          setFinishReason(message.reason)
          setPlayers(message.players)
          setMoves(message.moves)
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
        case 'DISCONNECTED':
          stopOpponentTyping()
          append(
            notice(
              roomStatusRef.current === 'PLAYING'
                ? `상대 연결이 끊겼습니다. ${message.graceSeconds}초 안에 돌아오지 않으면 기권 처리됩니다.`
                : `상대 연결이 끊겼습니다. ${message.graceSeconds}초 안에 돌아오지 않으면 자리가 비워집니다.`,
            ),
          )
          break
        case 'RECONNECTED':
          append(notice('상대가 다시 연결됐습니다.'))
          break
        case 'LEFT':
          stopOpponentTyping()
          append(notice('상대가 나갔습니다.'))
          toaster.create({
            id: 'opponent-left',
            title: '상대가 나갔습니다',
            description:
              roomStatusRef.current === 'PLAYING'
                ? '대국은 기권승으로 끝났습니다.'
                : '초대 링크로 새 상대를 부를 수 있습니다.',
            duration: 4000,
          })
          break
        case 'MOVED':
          setMoves((prev) => [...prev, { x: message.x, y: message.y, color: message.color }])
          setTurn(opposite(message.color))
          break
        case 'TURN':
          setTurn(message.color)
          setTurnDeadline(Date.now() + message.remainingMs)
          break
        case 'TURN_TIMEOUT':
          append(
            notice(
              message.color === meRef.current
                ? '30초 안에 두지 않아 차례가 넘어갔습니다.'
                : '상대가 30초 안에 두지 않아 내 차례가 됐습니다.',
            ),
          )
          break
        case 'GAME_OVER':
          setWinner(message.winner)
          setTurn(null)
          setTurnDeadline(null)
          setFinishReason(message.reason)
          append(notice(gameOverText(message.winner, message.reason, meRef.current)))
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
          append(notice(`대국이 시작됐습니다. 당신은 ${COLOR_LABEL[message.color]}입니다.`))
          break
        case 'ERROR':
          if (MOVE_ERROR_CODES.includes(message.code)) {
            toaster.create({
              id: 'move-error',
              type: 'error',
              title: message.message,
              duration: 2000,
            })
            break
          }
          setError(message.message)
          break
      }
    }

    window.addEventListener('pagehide', handlePageHide)
    let socket: WebSocket | null = null
    const timer = setTimeout(() => {
      const playerId = encodeURIComponent(getPlayerId(roomId))
      socket = new WebSocket(webSocketUrl(`/ws/rooms/${roomId}?playerId=${playerId}`))
      socketRef.current = socket
      socket.onopen = () => setStatus('open')
      socket.onclose = (event) => {
        if (unloading || leavingRef.current) {
          return
        }
        setStatus('closed')
        setCloseCode(event.code)
        if (event.code === CLOSE_CODE.ROOM_NOT_FOUND) {
          clearRoomStorage(roomId)
          return
        }
        if (meRef.current) {
          append(
            notice('연결이 끊겼습니다. 새로고침하면 30초 안에는 같은 자리로 돌아올 수 있습니다.'),
          )
        }
      }
      socket.onmessage = (event) => handleMessage(JSON.parse(event.data) as ServerMessage)
    })

    return () => {
      window.removeEventListener('pagehide', handlePageHide)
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

  const leave = useCallback(() => {
    leavingRef.current = true
    send({ type: 'LEAVE' })
    clearRoomStorage(roomId)
  }, [roomId, send])

  const resign = useCallback(() => send({ type: 'RESIGN' }), [send])

  const place = useCallback((x: number, y: number) => send({ type: 'MOVE', x, y }), [send])

  const sendChat = useCallback(
    (text: string) => {
      setError(null)
      send({ type: 'CHAT', text })
    },
    [send],
  )

  return {
    status,
    closeCode,
    me,
    roomStatus,
    winner,
    players,
    moves,
    turn,
    turnDeadline,
    finishReason,
    entries,
    error,
    opponentTyping,
    setReady,
    sendChat,
    setTyping,
    place,
    resign,
    leave,
  }
}
