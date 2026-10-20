/**
 * 媒体 URL 工具：相对路径补全、绝对地址判断与缓存戳追加。
 */
export interface MediaUrlOptions {
  baseUrl?: string | (() => string | undefined)
}

function resolveBaseUrl(options: MediaUrlOptions): string {
  const value = typeof options.baseUrl === 'function' ? options.baseUrl() : options.baseUrl
  return (value ?? '').replace(/\/+$/, '')
}

export function isAbsoluteMediaUrl(path: string): boolean {
  return /^(https?:|data:|blob:)/i.test(path)
}

export function resolveMediaUrl(
  path: string | null | undefined,
  options: MediaUrlOptions = {},
): string {
  if (!path) return ''
  if (isAbsoluteMediaUrl(path)) return path
  const base = resolveBaseUrl(options)
  if (path.startsWith('/')) return `${base}${path}`
  return base ? `${base}/${path}` : path
}

export function withMediaCacheBust(
  url: string,
  revision?: string | number | null,
): string {
  if (!url || revision === undefined || revision === null || revision === '') return url
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}v=${encodeURIComponent(String(revision))}`
}

export function resolveMediaUrlWithRevision(
  path: string | null | undefined,
  revision?: string | number | null,
  options: MediaUrlOptions = {},
): string {
  return withMediaCacheBust(resolveMediaUrl(path, options), revision)
}
