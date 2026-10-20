/**
 * 浏览器 cookie 读写工具；非浏览器环境自动 no-op。
 */
import { isBrowser } from '../dom/runtime'

export interface CookieOptions {
  maxAge?: number
  expires?: Date
  path?: string
  domain?: string
  sameSite?: 'Strict' | 'Lax' | 'None'
  secure?: boolean
}

function cookieString(name: string, value: string, options: CookieOptions): string {
  const parts = [`${encodeURIComponent(name)}=${encodeURIComponent(value)}`]
  if (options.maxAge !== undefined) parts.push(`Max-Age=${Math.floor(options.maxAge)}`)
  if (options.expires) parts.push(`Expires=${options.expires.toUTCString()}`)
  parts.push(`Path=${options.path ?? '/'}`)
  if (options.domain) parts.push(`Domain=${options.domain}`)
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`)
  if (options.secure) parts.push('Secure')
  return parts.join('; ')
}

export function getCookie(name: string): string | null {
  if (!isBrowser()) return null
  const prefix = `${encodeURIComponent(name)}=`
  for (const item of document.cookie.split(';')) {
    const part = item.trim()
    if (!part.startsWith(prefix)) continue
    return decodeURIComponent(part.slice(prefix.length))
  }
  return null
}

export function setCookie(name: string, value: string, options: CookieOptions = {}): void {
  if (!isBrowser()) return
  document.cookie = cookieString(name, value, options)
}

export function removeCookie(name: string, options: CookieOptions = {}): void {
  setCookie(name, '', { ...options, maxAge: 0, expires: new Date(0) })
}
