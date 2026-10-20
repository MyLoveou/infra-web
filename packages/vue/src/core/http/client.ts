/**
 * 基于 fetch 的通用 HTTP 客户端。
 *
 * 负责 URL / query 拼接、token 注入、超时与取消、JSON / envelope 解析，
 * 以及 401 时的单次刷新重试；不绑定具体业务接口。
 */
import { buildQuery } from '../url/query'
import { HttpError } from './errors'
import type {
  Envelope,
  FetchLike,
  HttpClient,
  HttpClientOptions,
  RequestOptions,
} from './types'

const DEFAULT_TIMEOUT = 15000

function isAbsoluteURL(path: string): boolean {
  return /^https?:\/\//i.test(path)
}

function joinURL(baseURL: string, path: string): string {
  if (isAbsoluteURL(path)) return path
  const base = baseURL.replace(/\/+$/, '')
  const suffix = path.startsWith('/') ? path : `/${path}`
  return `${base}${suffix}`
}

function isBodyInit(body: unknown): body is BodyInit {
  return (
    typeof body === 'string' ||
    body instanceof Blob ||
    body instanceof FormData ||
    body instanceof URLSearchParams ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body)
  )
}

function readString(payload: unknown, key: string): string | undefined {
  if (!payload || typeof payload !== 'object') return undefined
  const value = (payload as Record<string, unknown>)[key]
  return typeof value === 'string' ? value : undefined
}

function readCode(payload: unknown): number | string | undefined {
  if (!payload || typeof payload !== 'object') return undefined
  const value = (payload as Record<string, unknown>).code
  return typeof value === 'number' || typeof value === 'string' ? value : undefined
}

function errorMessage(payload: unknown, response: Response): string {
  return (
    readString(payload, 'message') ??
    readString(payload, 'detail') ??
    (response.statusText || `HTTP ${response.status}`)
  )
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) return undefined
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    try {
      return await response.json()
    } catch {
      return undefined
    }
  }
  return await response.text()
}

function unwrapEnvelope<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'code' in payload && 'data' in payload) {
    const envelope = payload as Envelope<T>
    if (envelope.code !== 0) {
      throw new HttpError(envelope.message || `接口返回错误码 ${envelope.code}`, {
        status: 200,
        code: envelope.code,
        payload,
      })
    }
    return envelope.data
  }
  return payload as T
}

async function resolveHeaders(
  options: HttpClientOptions,
  request: RequestOptions,
  token: string | null,
): Promise<Headers> {
  const headers = new Headers()
  const base = typeof options.headers === 'function' ? await options.headers() : options.headers
  if (base) new Headers(base).forEach((value, key) => headers.set(key, value))
  if (request.headers) new Headers(request.headers).forEach((value, key) => headers.set(key, value))

  if (token) headers.set('Authorization', `${options.authScheme ?? 'Bearer'} ${token}`)
  if (
    request.body !== undefined &&
    !isBodyInit(request.body) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }
  return headers
}

interface TimeoutSignal {
  signal: AbortSignal
  timedOut: () => boolean
  cleanup: () => void
}

function createTimeoutSignal(base: AbortSignal | undefined, timeout: number): TimeoutSignal {
  const controller = new AbortController()
  let timeoutId: ReturnType<typeof setTimeout> | undefined
  let didTimeout = false

  const onAbort = () => controller.abort(base?.reason)
  if (base) {
    if (base.aborted) onAbort()
    else base.addEventListener('abort', onAbort, { once: true })
  }

  if (timeout > 0) {
    timeoutId = setTimeout(() => {
      didTimeout = true
      controller.abort(new Error('request_timeout'))
    }, timeout)
  }

  return {
    signal: controller.signal,
    timedOut: () => didTimeout,
    cleanup: () => {
      if (timeoutId !== undefined) clearTimeout(timeoutId)
      base?.removeEventListener('abort', onAbort)
    },
  }
}

async function request<T>(
  options: HttpClientOptions,
  path: string,
  requestOptions: RequestOptions = {},
): Promise<T> {
  const method = (requestOptions.method ?? 'GET').toUpperCase()
  const url = `${joinURL(options.baseURL ?? '', path)}${buildQuery(requestOptions.query)}`
  const timeout = requestOptions.timeout ?? options.timeout ?? DEFAULT_TIMEOUT
  const fetchImpl: FetchLike | undefined = options.fetch ?? globalThis.fetch?.bind(globalThis)
  if (!fetchImpl) {
    throw new HttpError('当前环境不支持 fetch', { status: 0, url, method })
  }

  let token = (await options.token?.()) ?? null
  let refreshed = false

  const send = async (authToken: string | null): Promise<T> => {
    const timeoutSignal = createTimeoutSignal(requestOptions.signal, timeout)
    try {
      const headers = await resolveHeaders(options, requestOptions, authToken)
      const body =
        requestOptions.body === undefined || isBodyInit(requestOptions.body)
          ? (requestOptions.body as BodyInit | undefined)
          : JSON.stringify(requestOptions.body)
      const response = await fetchImpl(url, {
        method,
        headers,
        body,
        signal: timeoutSignal.signal,
      })
      const payload = await parseBody(response)

      if (!response.ok) {
        throw new HttpError(errorMessage(payload, response), {
          status: response.status,
          code: readCode(payload),
          payload,
          url,
          method,
        })
      }

      const envelope = requestOptions.envelope ?? options.envelope ?? false
      return (envelope ? unwrapEnvelope<T>(payload) : payload) as T
    } catch (error) {
      if (error instanceof HttpError) throw error
      if (timeoutSignal.timedOut()) {
        throw new HttpError('请求超时', {
          status: 0,
          code: 'timeout',
          url,
          method,
          cause: error,
        })
      }
      const aborted = requestOptions.signal?.aborted ?? false
      throw new HttpError(aborted ? '请求已取消' : '网络请求失败', {
        status: 0,
        code: aborted ? 'aborted' : 'network_error',
        url,
        method,
        cause: error,
      })
    } finally {
      timeoutSignal.cleanup()
    }
  }

  try {
    return await send(token)
  } catch (error) {
    if (!(error instanceof HttpError) || error.status !== 401) throw error

    if (options.refreshToken && !refreshed) {
      refreshed = true
      let nextToken: string | null = null
      try {
        nextToken = (await options.refreshToken()) ?? null
      } catch {
        nextToken = null
      }
      if (nextToken) {
        token = nextToken
        return await send(token)
      }
    }

    await options.onUnauthorized?.(error)
    throw error
  }
}

export function createHttpClient(options: HttpClientOptions = {}): HttpClient {
  return {
    request: <T>(path: string, init?: RequestOptions) => request<T>(options, path, init),
    get: <T>(path: string, init?: RequestOptions) =>
      request<T>(options, path, { ...init, method: 'GET' }),
    post: <T>(path: string, body?: unknown, init?: RequestOptions) =>
      request<T>(options, path, { ...init, method: 'POST', body }),
    put: <T>(path: string, body?: unknown, init?: RequestOptions) =>
      request<T>(options, path, { ...init, method: 'PUT', body }),
    patch: <T>(path: string, body?: unknown, init?: RequestOptions) =>
      request<T>(options, path, { ...init, method: 'PATCH', body }),
    delete: <T>(path: string, init?: RequestOptions) =>
      request<T>(options, path, { ...init, method: 'DELETE' }),
  }
}
