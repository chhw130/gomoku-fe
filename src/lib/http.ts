import axios, { type AxiosError, type AxiosResponse } from 'axios'
import { API_BASE_URL } from './server-url'

type ApiResult<T> = { message: string; data: T }
type ErrorResponse = { code: string; message: string }

export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export const http = axios.create({ baseURL: API_BASE_URL, timeout: 5000 })

async function unwrap<T>(request: Promise<AxiosResponse<ApiResult<T>>>): Promise<T> {
  try {
    const res = await request
    return res.data.data
  } catch (e) {
    throw axios.isAxiosError<ErrorResponse>(e) ? toApiError(e) : e
  }
}

function toApiError(error: AxiosError<ErrorResponse>): ApiError {
  if (error.response) {
    const { status, data } = error.response
    return new ApiError(status, data?.code ?? 'UNKNOWN', data?.message ?? `요청 실패 (${status})`)
  }
  return new ApiError(0, 'NETWORK_ERROR', '서버에 연결할 수 없습니다.')
}

export function get<T>(url: string): Promise<T> {
  return unwrap(http.get<ApiResult<T>>(url))
}

export function post<T>(url: string, body?: unknown): Promise<T> {
  return unwrap(http.post<ApiResult<T>>(url, body))
}
