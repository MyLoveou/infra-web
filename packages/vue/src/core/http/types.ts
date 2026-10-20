/**
 * HTTP 客户端公共类型：请求参数、响应信封与可注入的 fetch 实现。
 */
import type { HttpError } from './errors'

export type MaybePromise<T> = T | Promise<T>

export type QueryScalar = string | number | boolean | null | undefined
export type QueryValue = QueryScalar | readonly QueryScalar[]
export type QueryParams = Record<string, QueryValue>

export interface Envelope<T> {
  code: number
  message?: string
  data: T
}

export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>

export interface HttpClientOptions {
  baseURL?: string
  timeout?: number
  headers?: HeadersInit | (() => MaybePromise<HeadersInit>)
  token?: () => MaybePromise<string | null | undefined>
  authScheme?: string
  envelope?: boolean
  refreshToken?: () => MaybePromise<string | null | undefined>
  onUnauthorized?: (error: HttpError) => MaybePromise<void>
  fetch?: FetchLike
}

export interface RequestOptions {
  method?: string
  query?: QueryParams
  body?: unknown
  headers?: HeadersInit
  signal?: AbortSignal
  timeout?: number
  envelope?: boolean
}

export interface HttpClient {
  request<T>(path: string, options?: RequestOptions): Promise<T>
  get<T>(path: string, options?: RequestOptions): Promise<T>
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
  delete<T>(path: string, options?: RequestOptions): Promise<T>
}
