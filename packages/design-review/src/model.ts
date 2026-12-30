import { RESERVED_PAGE_IDS } from './constants'
import type {
  CompletenessFilter,
  ComponentFilter,
  ComponentReviewEntry,
  DesignReviewCatalog,
  ReviewGap,
  ReviewIssue,
  ReviewModel,
  ReviewSummary,
  ScenarioFilter,
  ScenarioGapCode,
  ScenarioReviewEntry,
} from './types'

type ReviewEntry = ComponentReviewEntry | ScenarioReviewEntry

const SCENARIO_FLOW_GAP_CODES: ScenarioGapCode[] = [
  'scenario-entry',
  'scenario-steps',
  'scenario-branches',
  'scenario-exit-paths',
]

export function isComponentDocGap(gap: ReviewGap): boolean {
  return gap.code.startsWith('component-')
}

export function isScenarioFlowGap(gap: ReviewGap): boolean {
  return SCENARIO_FLOW_GAP_CODES.includes(gap.code as ScenarioGapCode)
}

/**
 * 组件在 catalog 中缺少哪些字段。这里只检查“有没有写”，
 * 不代表设计已通过、实现已验证或代码与规范一致。
 */
export function getComponentGaps(component: ComponentReviewEntry): ReviewGap[] {
  const gaps: ReviewGap[] = []
  if (!component.previews?.length) {
    gaps.push({ code: 'missing-previews', label: '缺少预览' })
  }
  if (!component.anatomy?.length) {
    gaps.push({ code: 'component-anatomy', label: '缺少结构与解剖' })
  }
  if (!component.variants?.length) {
    gaps.push({ code: 'component-variants', label: '缺少变体' })
  }
  if (!component.states?.length) {
    gaps.push({ code: 'component-states', label: '缺少状态' })
  }
  if (!component.specs?.length) {
    gaps.push({ code: 'component-specs', label: '缺少视觉规格' })
  }
  if (!component.interactions?.length) {
    gaps.push({ code: 'component-interactions', label: '缺少交互说明' })
  }
  if (!component.adaptations?.length) {
    gaps.push({ code: 'component-adaptations', label: '缺少适配说明' })
  }
  if (!component.edgeCases?.length) {
    gaps.push({ code: 'component-edge-cases', label: '缺少边界情况' })
  }
  if (!component.contentGuidelines?.length) {
    gaps.push({ code: 'component-content-guidelines', label: '缺少内容规范' })
  }
  if (!component.usage?.use?.length || !component.usage?.avoid?.length) {
    gaps.push({ code: 'component-usage', label: '缺少使用边界' })
  }
  if (!component.implementation?.paths?.length) {
    gaps.push({ code: 'missing-implementation', label: '未登记落地位置' })
  }
  return gaps
}

/**
 * 场景在 catalog 中缺少哪些字段。这里只检查“有没有写”，
 * 不代表设计已通过或流程已验证。
 */
export function getScenarioGaps(scenario: ScenarioReviewEntry): ReviewGap[] {
  const gaps: ReviewGap[] = []
  if (!scenario.previews?.length) {
    gaps.push({ code: 'missing-previews', label: '缺少预览' })
  }
  if (!scenario.entry?.trim()) {
    gaps.push({ code: 'scenario-entry', label: '缺少入口说明' })
  }
  if (!scenario.steps?.length) {
    gaps.push({ code: 'scenario-steps', label: '缺少主流程' })
  }
  if (!scenario.branches?.length) {
    gaps.push({ code: 'scenario-branches', label: '缺少关键分支' })
  }
  if (!scenario.exitPaths?.length) {
    gaps.push({ code: 'scenario-exit-paths', label: '缺少退出路径' })
  }
  if (!(scenario.componentIds ?? []).length) {
    gaps.push({ code: 'scenario-components', label: '未关联组件' })
  }
  if (!scenario.implementation?.paths?.length) {
    gaps.push({ code: 'missing-implementation', label: '未登记落地位置' })
  }
  return gaps
}

function validateEntries(
  entries: ReviewEntry[],
  kind: 'component' | 'scenario',
  issues: ReviewIssue[],
): Set<string> {
  const seen = new Set<string>()
  for (const entry of entries) {
    if (seen.has(entry.id)) {
      issues.push({
        code: `duplicate-${kind}-id`,
        severity: 'error',
        message: `${kind === 'component' ? '组件' : '场景'} ID 重复：${entry.id}`,
        entryId: entry.id,
      })
    }
    seen.add(entry.id)
    const previewIds = new Set<string>()
    for (const preview of entry.previews ?? []) {
      if (previewIds.has(preview.id)) {
        issues.push({
          code: 'duplicate-preview-id',
          severity: 'error',
          message: `${entry.id} 的预览 ID 重复：${preview.id}`,
          entryId: entry.id,
        })
      }
      previewIds.add(preview.id)
    }
  }
  return seen
}

export function validateCatalog(catalog: DesignReviewCatalog): ReviewIssue[] {
  const issues: ReviewIssue[] = []
  const componentIds = validateEntries(catalog.components, 'component', issues)
  validateEntries(catalog.scenarios, 'scenario', issues)

  const pageIds = new Set<string>()
  for (const page of catalog.pages ?? []) {
    if (RESERVED_PAGE_IDS.includes(page.id)) {
      issues.push({
        code: 'reserved-page-id',
        severity: 'error',
        message: `自定义页面不能使用保留 ID：${page.id}（保留：${RESERVED_PAGE_IDS.join('、')}）`,
        entryId: page.id,
      })
    }
    if (pageIds.has(page.id)) {
      issues.push({
        code: 'duplicate-page-id',
        severity: 'error',
        message: `自定义页面 ID 重复：${page.id}`,
        entryId: page.id,
      })
    }
    pageIds.add(page.id)
  }

  for (const scenario of catalog.scenarios) {
    for (const componentId of scenario.componentIds ?? []) {
      if (!componentIds.has(componentId)) {
        issues.push({
          code: 'unknown-component-ref',
          severity: 'error',
          message: `场景 ${scenario.id} 引用了不存在的组件：${componentId}`,
          entryId: scenario.id,
        })
      }
    }
  }

  return issues
}

export function summarizeCatalog(catalog: DesignReviewCatalog): ReviewSummary {
  const componentGaps = catalog.components.map(getComponentGaps)
  const scenarioGaps = catalog.scenarios.map(getScenarioGaps)
  const componentIds = new Set(catalog.components.map((component) => component.id))
  const countGap = (gaps: ReviewGap[], code: ReviewGap['code']): number =>
    gaps.filter((gap) => gap.code === code).length

  return {
    components: { total: catalog.components.length },
    scenarios: { total: catalog.scenarios.length },
    componentDocGaps: componentGaps.filter((gaps) =>
      gaps.some((gap) => isComponentDocGap(gap)),
    ).length,
    scenarioFlowGaps: scenarioGaps.filter((gaps) =>
      gaps.some((gap) => isScenarioFlowGap(gap)),
    ).length,
    missingPreviews: {
      components: componentGaps.reduce((total, gaps) => total + countGap(gaps, 'missing-previews'), 0),
      scenarios: scenarioGaps.reduce((total, gaps) => total + countGap(gaps, 'missing-previews'), 0),
    },
    missingImplementation: {
      components: componentGaps.reduce(
        (total, gaps) => total + countGap(gaps, 'missing-implementation'),
        0,
      ),
      scenarios: scenarioGaps.reduce(
        (total, gaps) => total + countGap(gaps, 'missing-implementation'),
        0,
      ),
    },
    unusedComponents: catalog.components.filter(
      (component) =>
        !catalog.scenarios.some((scenario) =>
          (scenario.componentIds ?? []).includes(component.id),
        ),
    ).length,
    scenariosWithoutComponents: catalog.scenarios.filter((scenario) => {
      const refs = [...new Set(scenario.componentIds ?? [])]
      return refs.length === 0 || !refs.some((id) => componentIds.has(id))
    }).length,
  }
}

export function buildReviewModel(catalog: DesignReviewCatalog): ReviewModel {
  const componentById = new Map<string, ComponentReviewEntry>()
  const scenarioById = new Map<string, ScenarioReviewEntry>()
  const scenariosByComponent = new Map<string, ScenarioReviewEntry[]>()

  for (const component of catalog.components) {
    if (!componentById.has(component.id)) {
      componentById.set(component.id, component)
    }
    scenariosByComponent.set(component.id, [])
  }
  for (const scenario of catalog.scenarios) {
    if (!scenarioById.has(scenario.id)) {
      scenarioById.set(scenario.id, scenario)
    }
    const referenced = new Set(scenario.componentIds ?? [])
    for (const componentId of referenced) {
      const list = scenariosByComponent.get(componentId)
      if (list) {
        list.push(scenario)
      }
    }
  }

  return {
    catalog,
    componentById,
    scenarioById,
    scenariosByComponent,
    issues: validateCatalog(catalog),
    summary: summarizeCatalog(catalog),
  }
}

function matchesSearch(search: string | undefined, fields: Array<string | undefined>): boolean {
  const query = search?.trim().toLowerCase()
  if (!query) {
    return true
  }
  return fields.some((field) => field?.toLowerCase().includes(query))
}

function matchesCompleteness(
  filter: CompletenessFilter | undefined,
  gaps: ReviewGap[],
): boolean {
  if (!filter || filter === 'all') {
    return true
  }
  if (filter === 'gaps') {
    return gaps.length > 0
  }
  return gaps.length === 0
}

export function filterComponents(
  components: ComponentReviewEntry[],
  filter: ComponentFilter = {},
): ComponentReviewEntry[] {
  return components.filter((component) => {
    return (
      matchesSearch(filter.search, [
        component.id,
        component.name,
        component.category,
        component.summary,
      ]) &&
      (!filter.category || filter.category === 'all' || component.category === filter.category) &&
      matchesCompleteness(filter.completeness, getComponentGaps(component))
    )
  })
}

export function filterScenarios(
  scenarios: ScenarioReviewEntry[],
  filter: ScenarioFilter = {},
): ScenarioReviewEntry[] {
  return scenarios.filter((scenario) => {
    return (
      matchesSearch(filter.search, [scenario.id, scenario.title, scenario.summary]) &&
      matchesCompleteness(filter.completeness, getScenarioGaps(scenario))
    )
  })
}
