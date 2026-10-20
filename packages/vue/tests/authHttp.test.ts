import { describe, expect, it, vi } from 'vitest'

import { createAuthHttpClient, createAuthTokenStore } from '../src'
import { createMemoryStorage } from '../src/core/storage'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('createAuthHttpClient', () => {
  it('refreshes an expired access token and retries once', async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = []
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      calls.push({ url, init })
      if (url.endsWith('/auth/refresh/')) {
        return jsonResponse({ access: 'new-access', refresh: 'new-refresh' })
      }
      const auth = new Headers(init?.headers).get('Authorization')
      return auth === 'Bearer new-access'
        ? jsonResponse({ ok: true })
        : jsonResponse({ detail: 'expired' }, 401)
    })

    const http = createAuthHttpClient({
      baseURL: '/api/v1',
      fetch: fetchMock,
      tokenStore: createAuthTokenStore({ storage: createMemoryStorage() }),
    })
    http.setTokens({ access: 'old-access', refresh: 'refresh-1' })

    await expect(http.get('/me')).resolves.toEqual({ ok: true })

    expect(calls.map((call) => call.url)).toEqual([
      '/api/v1/me',
      '/api/v1/auth/refresh/',
      '/api/v1/me',
    ])
    expect(http.store.getAccess()).toBe('new-access')
    expect(http.store.getRefresh()).toBe('new-refresh')
  })

  it('clears tokens when refresh is unavailable', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ detail: 'expired' }, 401))
    const http = createAuthHttpClient({
      baseURL: '/api/v1',
      fetch: fetchMock,
      tokenStore: createAuthTokenStore({ storage: createMemoryStorage() }),
    })
    http.setTokens({ access: 'only-access' })

    await expect(http.get('/me')).rejects.toMatchObject({ status: 401 })
    expect(http.store.getAccess()).toBeNull()
  })
})

