import type { ChatEntry } from './game-message'

const PREFIX = 'gomoku:'
const MAX_AGE_MS = 24 * 60 * 60 * 1000
const MAX_CHAT_ENTRIES = 100

type Stored<T> = { value: T; updatedAt: number }

function playerKey(roomId: string) {
  return `${PREFIX}player:${roomId}`
}

function chatKey(roomId: string) {
  return `${PREFIX}chat:${roomId}`
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Stored<T>).value : null
  } catch {
    return null
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify({ value, updatedAt: Date.now() } satisfies Stored<T>))
  } catch {
    return
  }
}

function randomUuid(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function pruneRoomStorage() {
  const now = Date.now()
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(PREFIX)) {
      continue
    }
    try {
      const stored = JSON.parse(localStorage.getItem(key) ?? '') as Stored<unknown>
      if (typeof stored.updatedAt !== 'number' || now - stored.updatedAt > MAX_AGE_MS) {
        localStorage.removeItem(key)
      }
    } catch {
      localStorage.removeItem(key)
    }
  }
}

export function getPlayerId(roomId: string): string {
  const playerId = read<string>(playerKey(roomId)) ?? randomUuid()
  write(playerKey(roomId), playerId)
  return playerId
}

export function loadChatHistory(roomId: string): ChatEntry[] {
  return read<ChatEntry[]>(chatKey(roomId)) ?? []
}

export function saveChatHistory(roomId: string, entries: ChatEntry[]) {
  write(chatKey(roomId), entries.slice(-MAX_CHAT_ENTRIES))
}

export function clearRoomStorage(roomId: string) {
  localStorage.removeItem(playerKey(roomId))
  localStorage.removeItem(chatKey(roomId))
}
