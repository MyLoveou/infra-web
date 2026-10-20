/**
 * URL query 构建与解析工具：支持数组、空值过滤与会并。
 */
import type { QueryParams } from '../http/types'

export interface BuildQueryOptions {
  skipEmpty?: boolean
}

export function buildQuery(params?: QueryParams, options: BuildQueryOptions = {}): string {
  if (!params) return ''
  const search = new URLSearchParams()
  const skipEmpty = options.skipEmpty ?? true

  for (const [key, value] of Object.entries(params)) {
    const values = Array.isArray(value) ? value : [value]
    for (const item of values) {
      if (item === undefined || item === null) continue
      if (skipEmpty && item === '') continue
      search.append(key, String(item))
    }
  }

  const result = search.toString()
  return result ? `?${result}` : ''
}

export function parseQuery(search: string): Record<string, string | string[]> {
  const result: Record<string, string | string[]> = {}
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  for (const key of new Set(params.keys())) {
    const values = params.getAll(key)
    result[key] = values.length > 1 ? values : (values[0] ?? '')
  }
  return result
}

export function mergeQuery(base: QueryParams = {}, patch: QueryParams = {}): string {
  return buildQuery({ ...base, ...patch })
}
