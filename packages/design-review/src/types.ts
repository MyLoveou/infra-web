import type { Component } from 'vue'

export type DesignStatus =
  | 'not-designed'
  | 'draft'
  | 'in-review'
  | 'approved'
  | 'changes-requested'

export type ImplementationStatus = 'not-started' | 'in-progress' | 'implemented' | 'verified'
export type ConsistencyStatus = 'unverified' | 'consistent' | 'drifted'

export interface ReviewState {
  design: DesignStatus
  implementation: ImplementationStatus
  consistency: ConsistencyStatus
}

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
  status: ReviewState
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
  status: ReviewState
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

export type DesignStatusFilter = 'all' | 'unapproved' | DesignStatus

export interface ComponentFilter {
  search?: string
  design?: DesignStatusFilter
  implementation?: ImplementationStatus | 'all'
  consistency?: ConsistencyStatus | 'all'
  category?: string
}

export interface ScenarioFilter {
  search?: string
  design?: DesignStatusFilter
  implementation?: ImplementationStatus | 'all'
  consistency?: ConsistencyStatus | 'all'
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

export interface ReviewCounts {
  total: number
  design: Record<DesignStatus, number>
  implementation: Record<ImplementationStatus, number>
  consistency: Record<ConsistencyStatus, number>
}

export interface ReviewSummary {
  components: ReviewCounts
  scenarios: ReviewCounts
  pendingReview: number
  approved: number
  implemented: number
  drifted: number
}

export interface ReviewModel {
  catalog: DesignReviewCatalog
  componentById: Map<string, ComponentReviewEntry>
  scenarioById: Map<string, ScenarioReviewEntry>
  scenariosByComponent: Map<string, ScenarioReviewEntry[]>
  issues: ReviewIssue[]
  summary: ReviewSummary
}
