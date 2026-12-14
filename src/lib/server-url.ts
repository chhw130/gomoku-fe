const apiOrigin: string = import.meta.env.VITE_API_ORIGIN ?? ''

export const API_BASE_URL = apiOrigin

export function webSocketUrl(path: string): string {
  const base = apiOrigin ? new URL(apiOrigin) : location
  const protocol = base.protocol === 'https:' ? 'wss' : 'ws'
  return `${protocol}://${base.host}${path}`
}
