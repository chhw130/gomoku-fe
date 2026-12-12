export type Color = 'BLACK' | 'WHITE'

export type PlayerState = { color: Color; ready: boolean }

export type ChatMessage = { from: Color; text: string; sentAt: string }

export type ServerMessage =
  | { type: 'ROOM_STATE'; me: Color; players: PlayerState[] }
  | { type: 'JOINED'; color: Color }
  | { type: 'LEFT'; color: Color }
  | ({ type: 'CHAT' } & ChatMessage)
  | { type: 'TYPING'; color: Color; typing: boolean }
  | { type: 'START'; color: Color }
  | { type: 'ERROR'; code: string; message: string }

export type ClientMessage =
  | { type: 'READY'; ready: boolean }
  | { type: 'CHAT'; text: string }
  | { type: 'TYPING'; typing: boolean }

export type ChatEntry = ({ kind: 'chat' } & ChatMessage) | { kind: 'notice'; text: string; sentAt: string }

export const CHAT_MAX_LENGTH = 200

export const COLOR_LABEL: Record<Color, string> = { BLACK: '흑', WHITE: '백' }

export const CLOSE_CODE = { ROOM_NOT_FOUND: 4404, ROOM_FULL: 4409 } as const
