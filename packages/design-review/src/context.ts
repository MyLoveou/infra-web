import type { ComputedRef, InjectionKey, Ref } from 'vue'
import { inject } from 'vue'

import type {
  ReviewCoreView,
  ReviewMotionMode,
  ReviewThemeOption,
  ReviewViewport,
  ReviewZoom,
} from './types'

export interface DesignReviewContext {
  theme: ComputedRef<ReviewThemeOption | null>
  themes: ComputedRef<ReviewThemeOption[]>
  viewport: ComputedRef<ReviewViewport>
  viewports: ComputedRef<ReviewViewport[]>
  zoom: Ref<ReviewZoom>
  motionMode: Ref<ReviewMotionMode>
  motionScale: ComputedRef<number>
  reducedMotion: ComputedRef<boolean>
  openComponent: (id: string) => void
  openScenario: (id: string) => void
  openView: (view: ReviewCoreView) => void
}

export const DESIGN_REVIEW_CONTEXT: InjectionKey<DesignReviewContext> =
  Symbol('infra-design-review')

export function useDesignReview(): DesignReviewContext {
  const context = inject(DESIGN_REVIEW_CONTEXT, null)
  if (!context) {
    throw new Error(
      'useDesignReview() 只能在 DesignReviewApp 内使用；自定义页面或预览组件需要通过审查台挂载。',
    )
  }
  return context
}
