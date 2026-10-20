import { describe, expect, it } from 'vitest'

import { buildQuery, mergeQuery, parseQuery } from '../src/core/url'

describe('query utilities', () => {
  it('builds queries and skips empty values', () => {
    expect(
      buildQuery({ page: 1, tags: ['a', 'b'], empty: '', missing: undefined, flag: false }),
    ).toBe('?page=1&tags=a&tags=b&flag=false')
  })

  it('keeps empty values when requested', () => {
    expect(buildQuery({ q: '' }, { skipEmpty: false })).toBe('?q=')
  })

  it('parses repeated keys into arrays', () => {
    expect(parseQuery('?tag=a&tag=b&page=2')).toEqual({ tag: ['a', 'b'], page: '2' })
  })

  it('merges query params with later values winning', () => {
    expect(mergeQuery({ page: 1, q: 'a' }, { page: 2 })).toBe('?page=2&q=a')
  })
})

