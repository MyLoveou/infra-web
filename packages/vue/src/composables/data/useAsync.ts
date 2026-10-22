/**
 * 管理一次异步请求的 data / loading / error。
 *
 * 通过递增 requestId 忽略过期响应，避免快速重复请求时旧结果覆盖新结果。
 */
import { ref, shallowRef, type Ref, type ShallowRef } from 'vue'

export interface UseAsyncOptions<T> {
  immediate?: boolean
  onSuccess?: (data: T) => void
  onError?: (error: unknown) => void
}

export interface UseAsyncResult<T> {
  data: ShallowRef<T | null>
  error: ShallowRef<unknown>
  loading: Ref<boolean>
  execute: () => Promise<T | null>
  reset: () => void
}

export function useAsync<T>(
  fn: () => Promise<T>,
  options: UseAsyncOptions<T> = {},
): UseAsyncResult<T> {
  const data = shallowRef<T | null>(null)
  const error = shallowRef<unknown>(null)
  const loading = ref(false)
  let requestId = 0

  async function execute(): Promise<T | null> {
    const current = ++requestId
    loading.value = true
    error.value = null
    try {
      const value = await fn()
      if (current === requestId) {
        data.value = value
        options.onSuccess?.(value)
      }
      return value
    } catch (cause) {
      if (current === requestId) {
        error.value = cause
        options.onError?.(cause)
      }
      return null
    } finally {
      if (current === requestId) loading.value = false
    }
  }

  function reset(): void {
    requestId += 1
    data.value = null
    error.value = null
    loading.value = false
  }

  if (options.immediate) void execute()

  return { data, error, loading, execute, reset }
}
