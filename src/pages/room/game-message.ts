export type Color = 'BLACK' | 'WHITE'

export type RoomStatus = 'WAITING' | 'PLAYING' | 'FINISHED'

export type PlayerState = { color: Color; ready: boolean; connected: boolean }

export type ChatMessage = { from: Color; text: string; sentAt: string }

export type GameOverReason = 'OPPONENT_LEFT'

export type ServerMessage =
  | {
      type: 'ROOM_STATE'
      me: Color
      status: RoomStatus
      winner: Color | null
      players: PlayerState[]
    }
  | { type: 'JOINED'; color: Color }
  | { type: 'LEFT'; color: Color }
  | { type: 'DISCONNECTED'; color: Color; graceSeconds: number }
  | { type: 'RECONNECTED'; color: Color }
  | { type: 'GAME_OVER'; winner: Color; reason: GameOverReason }
  | ({ type: 'CHAT' } & ChatMessage)
  | { type: 'TYPING'; color: Color; typing: boolean }
  | { type: 'START'; color: Color }
  | { type: 'ERROR'; code: string; message: string }

export type ClientMessage =
  | { type: 'READY'; ready: boolean }
  | { type: 'CHAT'; text: string }
  | { type: 'TYPING'; typing: boolean }
  | { type: 'LEAVE' }

export type ChatEntry =
  ({ kind: 'chat' } & ChatMessage) | { kind: 'notice'; text: string; sentAt: string }

export const CHAT_MAX_LENGTH = 200

export const COLOR_LABEL: Record<Color, string> = { BLACK: '흑', WHITE: '백' }

export const CLOSE_CODE = {
  REPLACED: 4001,
  BAD_PLAYER_ID: 4400,
  ROOM_NOT_FOUND: 4404,
  ROOM_FULL: 4409,
} as const
