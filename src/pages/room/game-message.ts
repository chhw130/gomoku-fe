export type Color = 'BLACK' | 'WHITE'

export type RoomStatus = 'WAITING' | 'PLAYING' | 'FINISHED'

export type PlayerState = { color: Color; ready: boolean; connected: boolean }

export type ChatMessage = { from: Color; text: string; sentAt: string }

export type GameOverReason = 'FIVE_IN_A_ROW' | 'OPPONENT_LEFT' | 'RESIGNED'

export type Move = { x: number; y: number; color: Color }

export type ServerMessage =
  | {
      type: 'ROOM_STATE'
      me: Color
      status: RoomStatus
      winner: Color | null
      reason: GameOverReason | null
      turn: Color | null
      turnRemainingMs: number | null
      players: PlayerState[]
      moves: Move[]
    }
  | { type: 'JOINED'; color: Color }
  | { type: 'LEFT'; color: Color }
  | { type: 'DISCONNECTED'; color: Color; graceSeconds: number }
  | { type: 'RECONNECTED'; color: Color }
  | { type: 'GAME_OVER'; winner: Color; reason: GameOverReason }
  | ({ type: 'CHAT' } & ChatMessage)
  | { type: 'TYPING'; color: Color; typing: boolean }
  | { type: 'START'; color: Color }
  | ({ type: 'MOVED' } & Move)
  | { type: 'TURN'; color: Color; remainingMs: number }
  | { type: 'TURN_TIMEOUT'; color: Color }
  | { type: 'ERROR'; code: string; message: string }

export type ClientMessage =
  | { type: 'READY'; ready: boolean }
  | { type: 'CHAT'; text: string }
  | { type: 'TYPING'; typing: boolean }
  | { type: 'LEAVE' }
  | { type: 'MOVE'; x: number; y: number }
  | { type: 'RESIGN' }

export type ChatEntry =
  ({ kind: 'chat' } & ChatMessage) | { kind: 'notice'; text: string; sentAt: string }

export const CHAT_MAX_LENGTH = 200

export const TURN_LIMIT_MS = 30_000

export const MOVE_ERROR_CODES = ['NOT_PLAYING', 'NOT_YOUR_TURN', 'OUT_OF_BOARD', 'OCCUPIED']

export function opposite(color: Color): Color {
  return color === 'BLACK' ? 'WHITE' : 'BLACK'
}

export const COLOR_LABEL: Record<Color, string> = { BLACK: '흑', WHITE: '백' }

export const CLOSE_CODE = {
  REPLACED: 4001,
  BAD_PLAYER_ID: 4400,
  ROOM_NOT_FOUND: 4404,
  ROOM_FULL: 4409,
} as const
