/**
 * 展示格式化工具：日期、相对时间、数字、百分比、文件大小。
 */
export type DateInput = Date | string | number

export interface RelativeTimeOptions {
  now?: Date | number
  locale?: string
}

function toDate(value: DateInput): Date {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) throw new RangeError(`无效日期: ${String(value)}`)
  return date
}

export function formatDate(
  value: DateInput,
  options: Intl.DateTimeFormatOptions = {},
  locale?: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...options,
  }).format(toDate(value))
}

export function formatDateTime(
  value: DateInput,
  options: Intl.DateTimeFormatOptions = {},
  locale?: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    ...options,
  }).format(toDate(value))
}

export function formatRelativeTime(value: DateInput, options: RelativeTimeOptions = {}): string {
  const target = toDate(value).getTime()
  const now = options.now instanceof Date ? options.now.getTime() : (options.now ?? Date.now())
  const diff = target - now
  const abs = Math.abs(diff)

  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['year', 365 * 24 * 60 * 60 * 1000],
    ['month', 30 * 24 * 60 * 60 * 1000],
    ['day', 24 * 60 * 60 * 1000],
    ['hour', 60 * 60 * 1000],
    ['minute', 60 * 1000],
  ]

  for (const [unit, size] of units) {
    if (abs >= size) {
      return new Intl.RelativeTimeFormat(options.locale, { numeric: 'auto' }).format(
        Math.round(diff / size),
        unit,
      )
    }
  }
  return new Intl.RelativeTimeFormat(options.locale, { numeric: 'auto' }).format(
    Math.round(diff / 1000),
    'second',
  )
}

export function formatNumber(
  value: number,
  options: Intl.NumberFormatOptions = {},
  locale?: string,
): string {
  return new Intl.NumberFormat(locale, options).format(value)
}

export function formatCompactNumber(
  value: number,
  options: Intl.NumberFormatOptions = {},
  locale?: string,
): string {
  return formatNumber(value, { notation: 'compact', ...options }, locale)
}

export function formatPercent(
  value: number,
  options: Intl.NumberFormatOptions = {},
  locale?: string,
): string {
  return formatNumber(value, { style: 'percent', ...options }, locale)
}

export interface FileSizeOptions {
  decimals?: number
  base?: 1000 | 1024
  locale?: string
}

export function formatFileSize(bytes: number, options: FileSizeOptions = {}): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '-'
  if (bytes === 0) return '0 B'
  const base = options.base ?? 1024
  const decimals = options.decimals ?? 1
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(base)), units.length - 1)
  const value = bytes / base ** index
  return `${formatNumber(value, { maximumFractionDigits: decimals }, options.locale)} ${units[index]}`
}
