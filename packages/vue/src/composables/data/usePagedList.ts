/**
 * 通用分页列表状态。
 *
 * 只依赖调用方传入的 fetcher，不绑定具体 HTTP 客户端或路由；
 * 页码、每页数量、总数、加载 / 错误与翻页动作统一管理。
 */
import { computed, ref, shallowRef, type ComputedRef, type Ref, type ShallowRef } from 'vue'

export interface PageParams {
  page: number
  pageSize: number
}

export interface PagedResult<T> {
  count: number
  results: T[]
}

export type PagedFetcher<T> = (params: PageParams) => Promise<PagedResult<T>>

export interface UsePagedListOptions<T> {
  pageSize?: number
  immediate?: boolean
  onSuccess?: (result: PagedResult<T>) => void
  onError?: (error: unknown) => void
}

export interface UsePagedListResult<T> {
  page: Ref<number>
  pageSize: Ref<number>
  items: ShallowRef<T[]>
  results: ShallowRef<T[]>
  total: Ref<number>
  count: Ref<number>
  loading: Ref<boolean>
  error: ShallowRef<unknown>
  totalPages: ComputedRef<number>
  load: (targetPage?: number) => Promise<void>
  setPage: (next: number) => Promise<void>
  next: () => Promise<void>
  prev: () => Promise<void>
  reload: () => Promise<void>
}

export function usePagedList<T>(
  fetcher: PagedFetcher<T>,
  options: UsePagedListOptions<T> = {},
): UsePagedListResult<T> {
  const page = ref(1)
  const pageSize = ref(options.pageSize ?? 20)
  const items = shallowRef<T[]>([])
  const total = ref(0)
  const loading = ref(false)
  const error = shallowRef<unknown>(null)

  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))
  let requestId = 0

  async function load(targetPage = page.value): Promise<void> {
    const current = ++requestId
    const nextPage = Math.max(1, targetPage)
    page.value = nextPage
    loading.value = true
    error.value = null
    try {
      const result = await fetcher({ page: nextPage, pageSize: pageSize.value })
      if (current !== requestId) return
      items.value = result.results
      total.value = result.count
      options.onSuccess?.(result)
    } catch (cause) {
      if (current !== requestId) return
      error.value = cause
      options.onError?.(cause)
    } finally {
      if (current === requestId) loading.value = false
    }
  }

  async function setPage(next: number): Promise<void> {
    const target = Math.min(Math.max(1, next), totalPages.value)
    if (target === page.value) return
    await load(target)
  }

  async function prev(): Promise<void> {
    await setPage(page.value - 1)
  }

  async function next(): Promise<void> {
    await setPage(page.value + 1)
  }

  async function reload(): Promise<void> {
    await load(page.value)
  }

  if (options.immediate !== false) void load(1)

  return {
    page,
    pageSize,
    items,
    results: items,
    total,
    count: total,
    loading,
    error,
    totalPages,
    load,
    setPage,
    next,
    prev,
    reload,
  }
}
