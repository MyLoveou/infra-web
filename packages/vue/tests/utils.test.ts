import { describe, expect, it } from 'vitest'

import { EnumLabelMap, canGoNext } from '../src'

describe('EnumLabelMap', () => {
  const labels = new EnumLabelMap({ draft: '草稿', published: '已发布' })

  it('maps values to labels and back', () => {
    expect(labels.toLabel('draft')).toBe('草稿')
    expect(labels.toValue('已发布')).toBe('published')
    expect(labels.toValue('missing')).toBeUndefined()
    expect(labels.toValue('missing', 'draft')).toBe('draft')
  })

  it('reports known values and entries', () => {
    expect(labels.hasValue('draft')).toBe(true)
    expect(labels.hasValue('missing')).toBe(false)
    expect(labels.entries()).toEqual([
      ['draft', '草稿'],
      ['published', '已发布'],
    ])
  })
})

describe('canGoNext', () => {
  it('allows moving inside the loaded range', () => {
    expect(canGoNext(0, 3, false, false)).toBe(true)
    expect(canGoNext(2, 3, false, false)).toBe(false)
  })

  it('allows moving when more data is available or loading', () => {
    expect(canGoNext(2, 3, true, false)).toBe(true)
    expect(canGoNext(2, 3, false, true)).toBe(true)
    expect(canGoNext(-1, 3, true, true)).toBe(false)
  })
})
