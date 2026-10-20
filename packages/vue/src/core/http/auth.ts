/**
 * 鉴权 HTTP 客户端。
 *
 * 在 createHttpClient 之上接入 token store、主动刷新、单飞刷新与 401 重试；
 * token 的存取默认使用带命名空间的 storage，可替换为自定义实现。
 */
import { createStorage, type CreateStorageOptions } from '../storage'
import { createHttpClient } from './client'
import type { HttpClient, HttpClientOptions, MaybePromise } from './types'

export interface AuthTokens {
  access: string
  refresh?: string
}

export interface AuthTokenStore {
  getAccess(): string | null
  getRefresh(): string | null
  setTokens(tokens: AuthTokens): void
  clear(): void
}

export interface CreateAuthTokenStoreOptions extends CreateStorageOptions {
  accessKey?: string
  refreshKey?: string
}

export function createAuthTokenStore(
  options: CreateAuthTokenStoreOptions = {},
): AuthTokenStore {
  const storage = createStorage({
    namespace: options.namespace ?? 'infra-auth',
    storage: options.storage,
  })
  const accessKey = options.accessKey ?? 'access'
  const refreshKey = options.refreshKey ?? 'refresh'

  return {
    getAccess: () => storage.get<string>(accessKey),
    getRefresh: () => storage.get<string>(refreshKey),
    setTokens(tokens) {
      storage.set(accessKey, tokens.access)
      if (tokens.refresh !== undefined) storage.set(refreshKey, tokens.refresh)
    },
    clear() {
      storage.remove(accessKey)
      storage.remove(refreshKey)
    },
  }
}

export interface AuthHttpClientOptions
  extends Omit<HttpClientOptions, 'token' | 'refreshToken' | 'onUnauthorized'> {
  tokenStore?: AuthTokenStore
  refreshPath?: string
  proactiveRefreshSeconds?: number
  onUnauthorized?: () => MaybePromise<void>
}

export interface AuthHttpClient extends HttpClient {
  store: AuthTokenStore
  refresh: () => Promise<string | null>
  setTokens: (tokens: AuthTokens) => void
  clearTokens: () => void
}

function getTokenExpiry(token: string): number | null {
  const part = token.split('.')[1]
  if (!part || typeof atob !== 'function') return null
  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const payload = JSON.parse(atob(padded)) as { exp?: unknown }
    return typeof payload.exp === 'number' ? payload.exp : null
  } catch {
    return null
  }
}

export function createAuthHttpClient(options: AuthHttpClientOptions = {}): AuthHttpClient {
  const {
    tokenStore,
    refreshPath = '/auth/refresh/',
    proactiveRefreshSeconds = 0,
    onUnauthorized,
    ...clientOptions
  } = options
  const store = tokenStore ?? createAuthTokenStore()
  const refreshClient = createHttpClient({
    baseURL: clientOptions.baseURL,
    timeout: clientOptions.timeout,
    headers: clientOptions.headers,
    envelope: clientOptions.envelope,
    fetch: clientOptions.fetch,
  })

  let refreshing: Promise<string | null> | null = null

  function refresh(): Promise<string | null> {
    if (refreshing) return refreshing
    const refreshToken = store.getRefresh()
    if (!refreshToken) return Promise.resolve(null)

    refreshing = refreshClient
      .post<AuthTokens>(refreshPath, { refresh: refreshToken })
      .then((tokens) => {
        if (!tokens?.access) return null
        store.setTokens(tokens)
        return tokens.access
      })
      .catch(() => null)
      .finally(() => {
        refreshing = null
      })
    return refreshing
  }

  function needsRefresh(token: string): boolean {
    if (proactiveRefreshSeconds <= 0) return false
    const expiry = getTokenExpiry(token)
    if (expiry === null) return false
    return expiry - Math.floor(Date.now() / 1000) <= proactiveRefreshSeconds
  }

  async function currentToken(): Promise<string | null> {
    const access = store.getAccess()
    if (!access) {
      return store.getRefresh() ? refresh() : null
    }
    if (needsRefresh(access)) {
      return (await refresh()) ?? access
    }
    return access
  }

  const client = createHttpClient({
    ...clientOptions,
    token: currentToken,
    refreshToken: refresh,
    onUnauthorized: async () => {
      store.clear()
      await onUnauthorized?.()
    },
  })

  return {
    ...client,
    store,
    refresh,
    setTokens: (tokens) => store.setTokens(tokens),
    clearTokens: () => store.clear(),
  }
}
