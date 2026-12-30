/**
 * @infra/design-review 公共入口。
 *
 * 只提供审查台基础设施：目录模型、覆盖计算、预览容器与审查 UI。
 * 不包含任何项目的组件、令牌、布局、场景或示例数据。
 */
import './styles.css'

export { default as DesignReviewApp } from './components/DesignReviewApp.vue'
export { default as DesignReviewPreview } from './components/PreviewStage.vue'
export { default as DesignReviewStatusBadges } from './components/StatusBadges.vue'
export * from './types'
export * from './model'
export * from './labels'
export * from './constants'
export * from './location'
export * from './preview'
export { DESIGN_REVIEW_CONTEXT, useDesignReview } from './context'
export type { DesignReviewContext } from './context'
