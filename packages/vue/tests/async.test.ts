import { afterEach, describe, expect, it, vi } from 'vitest'

import { debounce, retry, sleep, throttle, withTimeout } from '../src/core/async'

describe('async utilities', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('debounces calls and keeps the latest arguments', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const debounced = debounce(fn, 100)

    debounced('a')
    debounced('b')
    debounced('c')

    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(99)
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledOnce()
    expect(fn).toHaveBeenCalledWith('c')
  })

  it('supports cancel and flush on debounce', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const debounced = debounce(fn, 100)

    debounced('x')
    debounced.cancel()
    vi.advanceTimersByTime(100)
    expect(fn).not.toHaveBeenCalled()

    debounced('y')
    debounced.flush()
    expect(fn).toHaveBeenCalledWith('y')
  })

  it('throttles leading and trailing calls', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const throttled = throttle(fn, 100)

    throttled('a')
    throttled('b')
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenLastCalledWith('a')

    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenLastCalledWith('b')
  })

  it('retries until success', async () => {
    let attempts = 0
    const value = await retry(
      async () => {
        attempts += 1
        if (attempts < 3) throw new Error('try again')
        return 'ok'
      },
      { retries: 3, delay: 0 },
    )

    expect(value).toBe('ok')
    expect(attempts).toBe(3)
  })

  it('stops retrying when shouldRetry returns false', async () => {
    let attempts = 0
    await expect(
      retry(
        async () => {
          attempts += 1
          throw new Error('fatal')
        },
        { retries: 3, delay: 0, shouldRetry: () => false },
      ),
    ).rejects.toThrow('fatal')
    expect(attempts).toBe(1)
  })

  it('times out a pending promise', async () => {
    vi.useFakeTimers()
    const pending = withTimeout(new Promise<never>(() => {}), 50)
    const assertion = expect(pending).rejects.toThrow('操作超时')
    await vi.advanceTimersByTimeAsync(50)
    await assertion
  })

  it('rejects sleep when aborted', async () => {
    const controller = new AbortController()
    const promise = sleep(1000, controller.signal)
    controller.abort()
    await expect(promise).rejects.toBeTruthy()
  })
})

