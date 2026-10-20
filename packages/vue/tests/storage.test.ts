import { describe, expect, it, vi } from 'vitest'

import { createMemoryStorage, createStorage } from '../src/core/storage'

describe('storage utilities', () => {
  it('stores and reads namespaced values', () => {
    const storage = createStorage({ namespace: 'demo', storage: createMemoryStorage() })
    storage.set('profile', { name: 'infra' })

    expect(storage.get<{ name: string }>('profile')).toEqual({ name: 'infra' })
    expect(storage.has('profile')).toBe(true)

    storage.remove('profile')
    expect(storage.get('profile')).toBeNull()
  })

  it('expires values by ttl', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
    const storage = createStorage({ storage: createMemoryStorage() })

    storage.set('token', 'abc', 1000)
    expect(storage.get('token')).toBe('abc')

    vi.advanceTimersByTime(1000)
    expect(storage.get('token')).toBeNull()
    vi.useRealTimers()
  })

  it('clears only the configured namespace', () => {
    const backing = createMemoryStorage()
    const a = createStorage({ namespace: 'a', storage: backing })
    const b = createStorage({ namespace: 'b', storage: backing })

    a.set('x', 1)
    b.set('x', 2)
    a.clear()

    expect(a.get('x')).toBeNull()
    expect(b.get('x')).toBe(2)
  })
})

