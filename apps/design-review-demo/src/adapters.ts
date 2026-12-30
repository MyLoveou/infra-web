import type { DesignReviewAdapters } from '@infra/design-review'

const prefersReducedMotion =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false

/**
 * 示例适配器：真实项目在这里把自己的主题切换、视口处理与动效偏好接上。
 * 预览区本身通过 data-review-* 属性响应；这里的回调只演示项目侧如何接管全局状态。
 */
export const adapters: DesignReviewAdapters = {
  themes: [
    { id: 'light', label: '浅色', mode: 'light' },
    { id: 'dark', label: '深色', mode: 'dark' },
  ],
  defaultTheme: 'light',
  onThemeChange(theme) {
    document.documentElement.style.colorScheme = theme.mode
  },
  viewports: [
    { id: 'desktop', label: '桌面 1440', width: 1440 },
    { id: 'tablet', label: '平板 834', width: 834 },
    { id: 'phone', label: '窄屏 390', width: 390 },
    { id: 'fit', label: '适应容器', width: 0, fit: true },
  ],
  defaultViewport: 'desktop',
  onViewportChange() {
    // 示例项目没有需要同步的全局视口状态；真实项目可在这里关闭侧栏或暂停动画。
  },
  initialReducedMotion: prefersReducedMotion,
  onReducedMotionChange(reduced) {
    // 预览区由 data-review-reduced-motion 驱动；这里把偏好同步到文档根，供审查台外的示例使用。
    document.documentElement.dataset.demoReducedMotion = reduced ? 'true' : 'false'
  },
}
