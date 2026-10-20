import { describe, expect, it } from 'vitest'

import {
  formatCompactNumber,
  formatDate,
  formatFileSize,
  formatPercent,
  formatRelativeTime,
} from '../src/core/format'

describe('format utilities', () => {
  it('formats dates with a fixed locale', () => {
    expect(formatDate('2026-10-20T00:00:00Z', {}, 'en-GB')).toBe('20/10/2026')
  })

  it('formats relative time', () => {
    const now = new Date('2026-10-20T12:00:00Z')
    expect(formatRelativeTime('2026-10-20T11:00:00Z', { now, locale: 'en' })).toBe(
      '1 hour ago',
    )
  })

  it('formats numbers and percentages', () => {
    expect(formatCompactNumber(12000, {}, 'en')).toMatch(/12K/i)
    expect(formatPercent(0.256, { maximumFractionDigits: 1 }, 'en')).toBe('25.6%')
  })

  it('formats file sizes', () => {
    expect(formatFileSize(0)).toBe('0 B')
    expect(formatFileSize(1536)).toBe('1.5 KB')
  })
})

