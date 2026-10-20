/**
 * 统一 HTTP 错误类型。
 *
 * 同时保留 HTTP 状态码、业务码、原始 payload 与请求信息，便于上层映射提示。
 */
export interface HttpErrorOptions {
  status: number
  code?: number | string
  payload?: unknown
  url?: string
  method?: string
  cause?: unknown
}

export class HttpError extends Error {
  readonly status: number
  readonly code?: number | string
  readonly payload?: unknown
  readonly url: string
  readonly method: string

  constructor(message: string, options: HttpErrorOptions) {
    super(message)
    this.name = 'HttpError'
    this.status = options.status
    this.code = options.code
    this.payload = options.payload
    this.url = options.url ?? ''
    this.method = options.method ?? ''
    if (options.cause !== undefined) {
      this.cause = options.cause
    }
  }
}
