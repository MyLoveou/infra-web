import { beforeEach, describe, expect, it } from 'vitest'
import { ref } from 'vue'

import {
  buildListQueryFromState,
  readListReturn,
  readPageFromRoute,
  resolveListReturnQuery,
  stashListReturn,
} from '../src'

describe('list route query utilities', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('reads page from route query', () => {
    expect(readPageFromRoute({ page: '3' })).toBe(3)
    expect(readPageFromRoute({ page: ['4'] })).toBe(4)
    expect(readPageFromRoute({})).toBe(1)
  })

  it('builds query from filter refs and page', () => {
    const query = buildListQueryFromState(
      { keyword: ref(' vite '), status: ref(''), page: ref('') },
      ref(2),
    )

    expect(query).toEqual({ keyword: 'vite', page: '2' })
  })

  it('stashes and merges list returns', () => {
    stashListReturn('/content/items', { keyword: 'vue', page: '2' })

    expect(readListReturn('/content/items')).toEqual({ keyword: 'vue', page: '2' })
    expect(resolveListReturnQuery('/content/items', { page: '3' })).toEqual({
      keyword: 'vue',
      page: '3',
    })
  })
})
