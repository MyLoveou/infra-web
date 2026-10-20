import { describe, expect, it, vi } from 'vitest'

import { usePagedList } from '../src'

describe('usePagedList', () => {
  it('loads pages and updates totals', async () => {
    const fetcher = vi.fn(async ({ page, pageSize }: { page: number; pageSize: number }) => ({
      count: 25,
      results: [{ id: (page - 1) * pageSize + 1 }],
    }))
    const list = usePagedList(fetcher, { pageSize: 10, immediate: false })

    expect(list.totalPages.value).toBe(1)

    await list.load()
    expect(fetcher).toHaveBeenCalledWith({ page: 1, pageSize: 10 })
    expect(list.items.value).toEqual([{ id: 1 }])
    expect(list.total.value).toBe(25)
    expect(list.totalPages.value).toBe(3)

    await list.setPage(3)
    expect(fetcher).toHaveBeenLastCalledWith({ page: 3, pageSize: 10 })
    expect(list.page.value).toBe(3)
  })

  it('captures errors and keeps loading state in sync', async () => {
    const fetcher = vi.fn(async () => {
      throw new Error('boom')
    })
    const list = usePagedList(fetcher, { immediate: false })

    await list.load()

    expect(list.error.value).toBeInstanceOf(Error)
    expect(list.loading.value).toBe(false)
  })

  it('ignores stale responses', async () => {
    let resolveFirst: ((value: { count: number; results: Array<{ id: number }> }) => void) | undefined
    const fetcher = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<{ count: number; results: Array<{ id: number }> }>((resolve) => {
            resolveFirst = resolve
          }),
      )
      .mockResolvedValueOnce({ count: 1, results: [{ id: 2 }] })

    const list = usePagedList(fetcher, { immediate: false })
    const first = list.load(1)
    const second = list.load(2)
    resolveFirst?.({ count: 2, results: [{ id: 1 }] })

    await Promise.all([first, second])

    expect(list.items.value).toEqual([{ id: 2 }])
    expect(list.total.value).toBe(1)
  })
})
