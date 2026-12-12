import type { ChatEntry } from './game-message'

const MAX_ENTRIES = 100

function key(roomId: string) {
  return `gomoku:chat:${roomId}`
}

export function loadChatHistory(roomId: string): ChatEntry[] {
  try {
    const raw = sessionStorage.getItem(key(roomId))
    return raw ? (JSON.parse(raw) as ChatEntry[]) : []
  } catch {
    return []
  }
}

export function saveChatHistory(roomId: string, entries: ChatEntry[]) {
  try {
    sessionStorage.setItem(key(roomId), JSON.stringify(entries.slice(-MAX_ENTRIES)))
  } catch {
    return
  }
}
