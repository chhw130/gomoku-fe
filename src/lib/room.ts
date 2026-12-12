import { get, post } from './http'

export type RoomStatus = 'WAITING' | 'PLAYING' | 'FINISHED'

export type Room = {
  id: string
  status: RoomStatus
  playerCount: number
}

export function createRoom(): Promise<Room> {
  return post<Room>('/api/rooms')
}

export function getRoom(roomId: string): Promise<Room> {
  return get<Room>(`/api/rooms/${roomId}`)
}

export function inviteUrl(roomId: string): string {
  return `${location.origin}/rooms/${roomId}`
}
