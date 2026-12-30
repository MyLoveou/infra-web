import type { Component } from 'vue'

export interface ImplementationReference {
  /** Repository-relative paths to the real implementation. */
  paths?: string[]
  notes?: string
}

export interface ReviewPreview {
  id: string
  title: string
  description?: string
  component: Component
}

export interface ComponentReviewEntry {
  id: string
  name: string
  category?: string
  summary?: string
  previews?: ReviewPreview[]
  variants?: string[]
  states?: string[]
  anatomy?: string[]
  specs?: string[]
  interactions?: string[]
  adaptations?: string[]
  edgeCases?: string[]
  contentGuidelines?: string[]
  usage?: {
    use?: string[]
    avoid?: string[]
  }
  implementation?: ImplementationReference
}

export interface ScenarioStep {
  title: string
  description?: string
}

export interface ScenarioReviewEntry {
  id: string
  title: string
  summary?: string
  previews?: ReviewPreview[]
  entry?: string
  steps?: ScenarioStep[]
  branches?: string[]
  exitPaths?: string[]
  componentIds?: string[]
  fidelity?: 'composition' | 'page' | 'full'
  implementation?: ImplementationReference
}

export interface ReviewPage {
  id: string
  title: string
  component: Component
}

export interface DesignReviewProject {
  name: string
  description?: string
  version?: string
}

export interface DesignReviewCatalog {
  project: DesignReviewProject
  components: ComponentReviewEntry[]
  scenarios: ScenarioReviewEntry[]
  pages?: ReviewPage[]
}

export interface ReviewThemeOption {
  id: string
  label: string
  mode: 'light' | 'dark'
}

export interface ReviewViewport {
  id: string
  label: string
  /** 固定宽度（px）；`fit` 为真时忽略该值。 */
  width: number
  /** 适应预览容器宽度，而不是固定视口宽度。 */
  fit?: boolean
  /** 项目提供的上下文提示，显示在预览读数条中。 */
  hint?: string
}

export type ReviewListDensity = 'comfortable' | 'compact'
/** `actual`：原始设计宽度，可横向滚动；`scale`：保持设计宽度，按可用宽度等比缩小。 */
export type ReviewZoom = 'actual' | 'scale'
export type ReviewMotionMode = 'normal' | 'slow' | 'reduce'

export interface DesignReviewAdapters {
  themes?: ReviewThemeOption[]
  defaultTheme?: string
  onThemeChange?: (theme: ReviewThemeOption) => void
  viewports?: ReviewViewport[]
  defaultViewport?: string
  onViewportChange?: (viewport: ReviewViewport) => void
  initialReducedMotion?: boolean
  onReducedMotionChange?: (reduced: boolean) => void
}

export type CompletenessFilter = 'all' | 'gaps' | 'complete'

export interface ComponentFilter {
  search?: string
  category?: string
  completeness?: CompletenessFilter
}

export interface ScenarioFilter {
  search?: string
  completeness?: CompletenessFilter
}

export type ReviewCoreView = 'overview' | 'scenarios' | 'components' | 'coverage'

export interface DesignReviewAppProps {
  catalog: DesignReviewCatalog
  adapters?: DesignReviewAdapters
  /**
   * 把当前视图、选中项与预览 / 列表偏好写入 URL hash。
   * 默认 true；宿主自己管理地址或不允许改 hash 时设为 false。
   */
  syncLocation?: boolean
}

export interface ReviewIssue {
  code: string
  severity: 'error' | 'warning'
  message: string
  entryId?: string
}

export type ComponentGapCode =
  | 'missing-previews'
  | 'component-anatomy'
  | 'component-variants'
  | 'component-states'
  | 'component-specs'
  | 'component-interactions'
  | 'component-adaptations'
  | 'component-edge-cases'
  | 'component-content-guidelines'
  | 'component-usage'
  | 'missing-implementation'

export type ScenarioGapCode =
  | 'missing-previews'
  | 'scenario-entry'
  | 'scenario-steps'
  | 'scenario-branches'
  | 'scenario-exit-paths'
  | 'scenario-components'
  | 'missing-implementation'

export type ReviewGapCode = ComponentGapCode | ScenarioGapCode

export interface ReviewGap {
  code: ReviewGapCode
  label: string
}

export interface ReviewSummary {
  components: { total: number }
  scenarios: { total: number }
  /** 有规范字段缺项的组件数（不含预览与落地位置）。 */
  componentDocGaps: number
  /** 有入口 / 主流程 / 分支 / 退出缺项的场景数。 */
  scenarioFlowGaps: number
  missingPreviews: { components: number; scenarios: number }
  missingImplementation: { components: number; scenarios: number }
  unusedComponents: number
  scenariosWithoutComponents: number
}

export interface ReviewModel {
  catalog: DesignReviewCatalog
  componentById: Map<string, ComponentReviewEntry>
  scenarioById: Map<string, ScenarioReviewEntry>
  scenariosByComponent: Map<string, ScenarioReviewEntry[]>
  issues: ReviewIssue[]
  summary: ReviewSummary
}
