import type { ReviewViewport, ReviewZoom } from './types'

/**
 * 计算预览的等比缩放比例。
 *
 * - `fit` 视口按可用宽度重排，不使用缩放；
 * - `actual` 保持原始大小；
 * - `scale` 保持设计宽度，只在可用宽度不足时缩小，不放大。
 */
export function computePreviewScale(input: {
  availableWidth: number
  viewport: Pick<ReviewViewport, 'width' | 'fit'>
  zoom: ReviewZoom
}): number {
  const { availableWidth, viewport, zoom } = input
  if (viewport.fit || zoom !== 'scale' || viewport.width <= 0 || availableWidth <= 0) {
    return 1
  }
  return Math.min(1, availableWidth / viewport.width)
}
