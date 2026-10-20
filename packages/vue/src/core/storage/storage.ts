/**
 * 带命名空间与 TTL 的 localStorage / sessionStorage 封装。
 *
 * 非浏览器环境自动回退到内存存储；clear 只清理当前命名空间。
 */
export interface StorageLike {
  readonly length: number
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
  clear(): void
  key(index: number): string | null
}

export type StorageTarget = StorageLike | 'local' | 'session'

export interface CreateStorageOptions {
  namespace?: string
  storage?: StorageTarget
}

export interface Storage {
  get<T>(key: string): T | null
  set<T>(key: string, value: T, ttlMs?: number): void
  remove(key: string): void
  clear(): void
  has(key: string): boolean
}

interface StoredValue<T> {
  v: T
  e?: number
}

const memoryData = new Map<string, string>()

const memoryStorage: StorageLike = {
  get length() {
    return memoryData.size
  },
  getItem(key) {
    return memoryData.get(key) ?? null
  },
  setItem(key, value) {
    memoryData.set(key, value)
  },
  removeItem(key) {
    memoryData.delete(key)
  },
  clear() {
    memoryData.clear()
  },
  key(index) {
    return [...memoryData.keys()][index] ?? null
  },
}

function resolveStorage(target: StorageTarget | undefined): StorageLike {
  if (target && typeof target === 'object') return target
  if (typeof window === 'undefined') return memoryStorage
  try {
    return target === 'session' ? window.sessionStorage : window.localStorage
  } catch {
    return memoryStorage
  }
}

function isStoredValue(value: unknown): value is StoredValue<unknown> {
  return Boolean(value) && typeof value === 'object' && 'v' in (value as Record<string, unknown>)
}

export function createStorage(options: CreateStorageOptions = {}): Storage {
  const storage = resolveStorage(options.storage)
  const prefix = options.namespace ? `${options.namespace}:` : ''

  const fullKey = (key: string) => `${prefix}${key}`

  const get = <T>(key: string): T | null => {
    const raw = storage.getItem(fullKey(key))
    if (raw === null) return null
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!isStoredValue(parsed)) return parsed as T
      if (parsed.e !== undefined && parsed.e <= Date.now()) {
        storage.removeItem(fullKey(key))
        return null
      }
      return parsed.v as T
    } catch {
      return raw as T
    }
  }

  return {
    get,
    set<T>(key: string, value: T, ttlMs?: number): void {
      const stored: StoredValue<T> = { v: value }
      if (ttlMs !== undefined && ttlMs > 0) stored.e = Date.now() + ttlMs
      storage.setItem(fullKey(key), JSON.stringify(stored))
    },
    remove(key: string): void {
      storage.removeItem(fullKey(key))
    },
    clear(): void {
      if (!prefix) {
        storage.clear()
        return
      }
      const matched: string[] = []
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index)
        if (key?.startsWith(prefix)) matched.push(key)
      }
      for (const key of matched) storage.removeItem(key)
    },
    has(key: string): boolean {
      return get(key) !== null
    },
  }
}

export function createMemoryStorage(): StorageLike {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    getItem(key) {
      return data.get(key) ?? null
    },
    setItem(key, value) {
      data.set(key, value)
    },
    removeItem(key) {
      data.delete(key)
    },
    clear() {
      data.clear()
    },
    key(index) {
      return [...data.keys()][index] ?? null
    },
  }
}
