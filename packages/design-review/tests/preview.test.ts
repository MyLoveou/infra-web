import { describe, expect, it } from 'vitest'

import { computePreviewScale } from '../src/preview'

describe('preview scale', () => {
  it('scales fixed-width previews down to the available width without upscaling', () => {
    expect(
      computePreviewScale({
        availableWidth: 1000,
        viewport: { width: 1440 },
        zoom: 'scale',
      }),
    ).toBeCloseTo(1000 / 1440)
    expect(
      computePreviewScale({
        availableWidth: 1600,
        viewport: { width: 1440 },
        zoom: 'scale',
      }),
    ).toBe(1)
  })

  it('does not scale for actual size, fit viewports, or unknown widths', () => {
    expect(
      computePreviewScale({
        availableWidth: 1000,
        viewport: { width: 1440 },
        zoom: 'actual',
      }),
    ).toBe(1)
    expect(
      computePreviewScale({
        availableWidth: 1000,
        viewport: { width: 1440, fit: true },
        zoom: 'scale',
      }),
    ).toBe(1)
    expect(
      computePreviewScale({
        availableWidth: 0,
        viewport: { width: 1440 },
        zoom: 'scale',
      }),
    ).toBe(1)
    expect(
      computePreviewScale({
        availableWidth: 1000,
        viewport: { width: 0 },
        zoom: 'scale',
      }),
    ).toBe(1)
  })
})
