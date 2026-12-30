import { CONSISTENCY_STATUSES, DESIGN_STATUSES, IMPLEMENTATION_STATUSES } from './labels'
import { RESERVED_PAGE_IDS } from './constants'
import type {
  ComponentFilter,
  ComponentReviewEntry,
  DesignReviewCatalog,
  DesignStatusFilter,
  ReviewCounts,
  ReviewIssue,
  ReviewModel,
  ReviewState,
  ReviewSummary,
  ScenarioFilter,
  ScenarioReviewEntry,
} from './types'

type ReviewEntry = ComponentReviewEntry | ScenarioReviewEntry

function emptyCounts(): ReviewCounts {
  return {
    total: 0,
    design: {
      'not-designed': 0,
      draft: 0,
      'in-review': 0,
      approved: 0,
      'changes-requested': 0,
    },
    implementation: {
      'not-started': 0,
      'in-progress': 0,
      implemented: 0,
      verified: 0,
    },
    consistency: {
      unverified: 0,
      consistent: 0,
      drifted: 0,
    },
  }
}

export function isPendingReview(state: ReviewState): boolean {
  return state.design === 'in-review' || state.design === 'changes-requested'
}

export function isApproved(state: ReviewState): boolean {
  return state.design === 'approved'
}

export function isImplemented(state: ReviewState): boolean {
  return state.implementation === 'implemented' || state.implementation === 'verified'
}

export function isDrifted(state: ReviewState): boolean {
  return state.consistency === 'drifted'
}

function countEntries(entries: ReviewEntry[]): ReviewCounts {
  const counts = emptyCounts()
  counts.total = entries.length
  for (const entry of entries) {
    counts.design[entry.status.design] += 1
    counts.implementation[entry.status.implementation] += 1
    counts.consistency[entry.status.consistency] += 1
  }
  return counts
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
    if (!entry.previews?.length) {
      issues.push({
        code: 'missing-previews',
        severity: 'warning',
        message: `${entry.id} 没有提供预览组件`,
        entryId: entry.id,
      })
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
  const allEntries: ReviewEntry[] = [...catalog.components, ...catalog.scenarios]
  return {
    components: countEntries(catalog.components),
    scenarios: countEntries(catalog.scenarios),
    pendingReview: allEntries.filter((entry) => isPendingReview(entry.status)).length,
    approved: allEntries.filter((entry) => isApproved(entry.status)).length,
    implemented: allEntries.filter((entry) => isImplemented(entry.status)).length,
    drifted: allEntries.filter((entry) => isDrifted(entry.status)).length,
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

function matchesDesign(design: ReviewState['design'], filter: DesignStatusFilter | undefined): boolean {
  if (!filter || filter === 'all') {
    return true
  }
  if (filter === 'unapproved') {
    return design !== 'approved'
  }
  return design === filter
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
      matchesDesign(component.status.design, filter.design) &&
      (!filter.implementation ||
        filter.implementation === 'all' ||
        component.status.implementation === filter.implementation) &&
      (!filter.consistency ||
        filter.consistency === 'all' ||
        component.status.consistency === filter.consistency) &&
      (!filter.category || filter.category === 'all' || component.category === filter.category)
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
      matchesDesign(scenario.status.design, filter.design) &&
      (!filter.implementation ||
        filter.implementation === 'all' ||
        scenario.status.implementation === filter.implementation) &&
      (!filter.consistency ||
        filter.consistency === 'all' ||
        scenario.status.consistency === filter.consistency)
    )
  })
}

export { CONSISTENCY_STATUSES, DESIGN_STATUSES, IMPLEMENTATION_STATUSES }
