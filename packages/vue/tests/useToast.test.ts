import { beforeEach, describe, expect, it, vi } from 'vitest'

import { showToast, useToast } from '../src'

describe('useToast', () => {
  beforeEach(() => {
    const { toasts, remove } = useToast()
    for (const toast of [...toasts.value]) remove(toast.id)
    vi.useRealTimers()
  })

  it('queues toasts and removes them after duration', () => {
    vi.useFakeTimers()
    const { toasts } = useToast()

    showToast('saved', 'success', 100)
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0]).toMatchObject({ text: 'saved', kind: 'success' })

    vi.advanceTimersByTime(100)
    expect(toasts.value).toHaveLength(0)
  })

  it('supports manual removal', () => {
    const { toasts, remove } = useToast()
    const id = showToast('hello', 'info', 0)

    expect(toasts.value).toHaveLength(1)
    remove(id)
    expect(toasts.value).toHaveLength(0)
  })
})
