/**
 * 错误提示映射。
 *
 * 将 HttpError / axios-like 错误转换为可展示的标题与描述，
 * 并裁剪 token 等敏感信息。
 */
import { HttpError } from './errors'

export type NotifyLevel = 'success' | 'info' | 'warning' | 'error'

export interface MappedError {
  title: string
  description?: string
  level?: NotifyLevel
}

const SENSITIVE = /bearer\s+\S+|token[=:]\s*\S+/gi

function clip(text: string): string {
  const clean = text.replace(SENSITIVE, '***').trim()
  return clean.length > 200 ? `${clean.slice(0, 200)}…` : clean
}

function detailText(data: unknown): string | null {
  if (data == null || typeof data !== 'object') return null
  const row = data as Record<string, unknown>
  const detail = row.detail
  if (typeof detail === 'string' && detail.trim()) return detail.trim()
  if (Array.isArray(detail)) {
    const parts = detail
      .map((item) => {
        if (typeof item === 'string') return item
        if (item && typeof item === 'object' && 'msg' in item) {
          return String((item as { msg: unknown }).msg)
        }
        return ''
      })
      .filter(Boolean)
    if (parts.length) return parts.join('；')
  }
  if (typeof row.message === 'string' && row.message.trim() && row.message !== 'ok') {
    return row.message.trim()
  }
  return null
}

interface HttpLike {
  code?: unknown
  message?: unknown
  response?: { status?: number; data?: unknown }
}

function asHttp(error: unknown): HttpLike | null {
  if (error == null || typeof error !== 'object') return null
  const row = error as HttpLike
  if (row.response || typeof row.code === 'string') return row
  return null
}

function fromStatus(status: number, detail: string | null, title: string): MappedError {
  if (detail) return { title, description: clip(detail), level: 'error' }
  if (status === 401 || status === 403) {
    return { title, description: '没有权限执行该操作', level: 'error' }
  }
  if (status === 404) {
    return { title, description: '请求的资源不存在', level: 'error' }
  }
  if (status >= 500) {
    return { title, description: '服务暂时不可用，请稍后重试', level: 'error' }
  }
  return { title, description: `请求失败（HTTP ${status}）`, level: 'error' }
}

export function mapHttpError(error: unknown, context = '操作'): MappedError {
  const title = `${context}失败`

  if (error instanceof HttpError) {
    if (error.code === 'timeout') {
      return { title, description: '请求超时，请检查网络后重试', level: 'error' }
    }
    if (error.status === 0) {
      return { title, description: '网络请求失败，请检查网络或服务地址', level: 'error' }
    }
    return fromStatus(error.status, detailText(error.payload), title)
  }

  const http = asHttp(error)
  if (http) {
    const message = typeof http.message === 'string' ? http.message : ''
    const code = typeof http.code === 'string' ? http.code : ''
    if (code === 'ECONNABORTED' || /timeout/i.test(message)) {
      return { title, description: '请求超时，请检查网络后重试', level: 'error' }
    }
    if (!http.response) {
      return { title, description: '网络请求失败，请检查网络或服务地址', level: 'error' }
    }
    const status = http.response.status ?? 0
    const detail = detailText(http.response.data) ?? (message || null)
    return fromStatus(status, detail, title)
  }

  if (error instanceof Error && error.message.trim()) {
    return { title, description: clip(error.message), level: 'error' }
  }
  return { title, description: '发生未知错误', level: 'error' }
}
