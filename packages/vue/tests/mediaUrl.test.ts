import { describe, expect, it } from 'vitest'

import { resolveMediaUrl, resolveMediaUrlWithRevision, withMediaCacheBust } from '../src'

describe('media URL utilities', () => {
  it('resolves relative media paths against a base URL', () => {
    expect(resolveMediaUrl('/media/a.jpg', { baseUrl: 'http://127.0.0.1:8000/' })).toBe(
      'http://127.0.0.1:8000/media/a.jpg',
    )
    expect(resolveMediaUrl('media/a.jpg', { baseUrl: 'http://127.0.0.1:8000' })).toBe(
      'http://127.0.0.1:8000/media/a.jpg',
    )
  })

  it('keeps absolute and empty URLs unchanged', () => {
    expect(resolveMediaUrl('https://cdn.test/a.jpg', { baseUrl: 'http://local' })).toBe(
      'https://cdn.test/a.jpg',
    )
    expect(resolveMediaUrl('', { baseUrl: 'http://local' })).toBe('')
  })

  it('adds cache busting revisions', () => {
    expect(withMediaCacheBust('/media/a.jpg', 'v2')).toBe('/media/a.jpg?v=v2')
    expect(withMediaCacheBust('/media/a.jpg?x=1', 2)).toBe('/media/a.jpg?x=1&v=2')
    expect(withMediaCacheBust('/media/a.jpg', null)).toBe('/media/a.jpg')
    expect(resolveMediaUrlWithRevision('/media/a.jpg', 3, { baseUrl: '/api' })).toBe(
      '/api/media/a.jpg?v=3',
    )
  })
})
