import { describe, expect, it, vi } from 'vitest'

import { HttpError, createHttpClient } from '../src/core/http'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('createHttpClient', () => {
  it('joins base URL, query and auth token', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ ok: true }))
    const client = createHttpClient({
      baseURL: '/api/v1',
      token: () => 'token-1',
      fetch: fetchMock,
    })

    await client.get('/pools', { query: { page: 2, empty: '' } })

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/v1/pools?page=2')
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer token-1')
  })

  it('unwraps envelopes and throws on business errors', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ code: 0, message: 'ok', data: { id: 1 } }))
      .mockResolvedValueOnce(jsonResponse({ code: 10003, message: 'pool exhausted', data: {} }))
    const client = createHttpClient({ envelope: true, fetch: fetchMock })

    await expect(client.get('/pools/token/stats')).resolves.toEqual({ id: 1 })
    await expect(client.get('/pools/token/acquire')).rejects.toMatchObject({
      code: 10003,
      message: 'pool exhausted',
    })
  })

  it('surfaces HTTP errors with status and payload', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ detail: '未认证' }, 403))
    const client = createHttpClient({ fetch: fetchMock })

    const error = await client.get('/admin/me').catch((value: unknown) => value)

    expect(error).toBeInstanceOf(HttpError)
    expect(error).toMatchObject({ status: 403, message: '未认证' })
  })

  it('refreshes the token once on 401 and retries', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ detail: 'expired' }, 401))
      .mockResolvedValueOnce(jsonResponse({ code: 0, data: { ok: true } }))
    const refreshToken = vi.fn(async () => 'token-2')
    const client = createHttpClient({
      envelope: true,
      token: () => 'token-1',
      refreshToken,
      fetch: fetchMock,
    })

    await expect(client.get('/admin/me')).resolves.toEqual({ ok: true })
    expect(refreshToken).toHaveBeenCalledOnce()

    const secondInit = fetchMock.mock.calls[1] as unknown as [string, RequestInit]
    expect(new Headers(secondInit[1].headers).get('Authorization')).toBe('Bearer token-2')
  })

  it('maps aborted requests to timeout errors', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn(
      (_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')))
        }),
    )
    const client = createHttpClient({ timeout: 50, fetch: fetchMock })

    const promise = client.get('/slow')
    const assertion = expect(promise).rejects.toMatchObject({ code: 'timeout' })
    await vi.advanceTimersByTimeAsync(50)
    await assertion
    vi.useRealTimers()
  })
})

