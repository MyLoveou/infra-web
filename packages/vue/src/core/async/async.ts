/**
 * 异步控制工具：sleep / debounce / throttle / retry / withTimeout。
 * 不依赖 Vue 与 DOM，浏览器、Node 与 SSR 均可使用。
 */

export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve()
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new Error('aborted'))
      return
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    const cleanup = () => {
      if (timer !== undefined) clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
    }
    const onAbort = () => {
      cleanup()
      reject(signal?.reason ?? new Error('aborted'))
    }
    timer = setTimeout(() => {
      cleanup()
      resolve()
    }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export interface DebouncedFunction<Args extends unknown[]> {
  (...args: Args): void
  cancel(): void
  flush(): void
}

export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => void,
  wait = 300,
): DebouncedFunction<Args> {
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastArgs: Args | undefined

  const invoke = () => {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
    if (!lastArgs) return
    const args = lastArgs
    lastArgs = undefined
    fn(...args)
  }

  const debounced = (...args: Args) => {
    lastArgs = args
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(invoke, wait)
  }

  debounced.cancel = () => {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
    lastArgs = undefined
  }
  debounced.flush = () => {
    if (lastArgs) invoke()
  }
  return debounced
}

export interface ThrottledFunction<Args extends unknown[]> {
  (...args: Args): void
  cancel(): void
  flush(): void
}

export function throttle<Args extends unknown[]>(
  fn: (...args: Args) => void,
  wait = 300,
): ThrottledFunction<Args> {
  let last = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastArgs: Args | undefined

  const invoke = () => {
    last = Date.now()
    if (!lastArgs) return
    const args = lastArgs
    lastArgs = undefined
    fn(...args)
  }

  const throttled = (...args: Args) => {
    lastArgs = args
    const remaining = wait - (Date.now() - last)
    if (remaining <= 0) {
      if (timer !== undefined) {
        clearTimeout(timer)
        timer = undefined
      }
      invoke()
      return
    }
    if (timer === undefined) {
      timer = setTimeout(() => {
        timer = undefined
        invoke()
      }, remaining)
    }
  }

  throttled.cancel = () => {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
    lastArgs = undefined
  }
  throttled.flush = () => {
    if (lastArgs) invoke()
  }
  return throttled
}

export interface RetryOptions {
  retries?: number
  delay?: number
  factor?: number
  maxDelay?: number
  jitter?: number
  signal?: AbortSignal
  shouldRetry?: (error: unknown, attempt: number) => boolean
  onRetry?: (error: unknown, attempt: number, wait: number) => void
}

export async function retry<T>(
  fn: (attempt: number) => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const retries = options.retries ?? 3
  const factor = options.factor ?? 2
  const maxDelay = options.maxDelay ?? 30000
  let delay = options.delay ?? 300

  for (let attempt = 0; ; attempt += 1) {
    try {
      return await fn(attempt)
    } catch (error) {
      if (attempt >= retries || options.shouldRetry?.(error, attempt) === false) throw error
      const base = Math.min(delay, maxDelay)
      const wait = Math.max(0, base + base * (options.jitter ?? 0) * Math.random())
      options.onRetry?.(error, attempt + 1, wait)
      await sleep(wait, options.signal)
      delay *= factor
    }
  }
}

export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message = '操作超时',
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms)
  })
  return Promise.race([promise, timeout]).finally(() => {
    if (timer !== undefined) clearTimeout(timer)
  })
}
