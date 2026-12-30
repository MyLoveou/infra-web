import { defineComponent, h } from 'vue'
import { describe, expect, it } from 'vitest'

import {
  buildReviewModel,
  filterComponents,
  filterScenarios,
  summarizeCatalog,
  validateCatalog,
} from '../src/model'
import type {
  ComponentReviewEntry,
  ConsistencyStatus,
  DesignReviewCatalog,
  DesignStatus,
  ImplementationStatus,
  ReviewState,
  ScenarioReviewEntry,
} from '../src/types'

const preview = defineComponent({ setup: () => () => h('div') })

function state(
  design: DesignStatus = 'draft',
  implementation: ImplementationStatus = 'not-started',
  consistency: ConsistencyStatus = 'unverified',
): ReviewState {
  return { design, implementation, consistency }
}

function component(
  id: string,
  overrides: Partial<ComponentReviewEntry> = {},
): ComponentReviewEntry {
  return {
    id,
    name: id,
    status: state(),
    previews: [{ id: 'default', title: '默认', component: preview }],
    ...overrides,
  }
}

function scenario(
  id: string,
  overrides: Partial<ScenarioReviewEntry> = {},
): ScenarioReviewEntry {
  return {
    id,
    title: id,
    status: state(),
    previews: [{ id: 'default', title: '默认', component: preview }],
    ...overrides,
  }
}

function makeCatalog(): DesignReviewCatalog {
  return {
    project: { name: '示例项目' },
    components: [
      component('button', {
        name: '按钮',
        category: '基础控件',
        status: state('in-review', 'implemented', 'unverified'),
      }),
      component('filter-bar', {
        name: '筛选条',
        category: '复合组件',
        status: state('approved', 'verified', 'consistent'),
      }),
      component('drifted-card', {
        name: '卡片',
        category: '复合组件',
        status: state('approved', 'implemented', 'drifted'),
      }),
      component('approved-pending', {
        name: '信息栏',
        category: '复合组件',
        status: state('approved', 'not-started', 'unverified'),
      }),
    ],
    scenarios: [
      scenario('image-library', {
        title: '图片库浏览',
        status: state('approved', 'implemented', 'unverified'),
        componentIds: ['button', 'filter-bar'],
      }),
      scenario('search', {
        title: '搜索与筛选',
        status: state('in-review', 'not-started', 'unverified'),
        componentIds: ['filter-bar'],
      }),
      scenario('empty', {
        title: '空场景',
        status: state('not-designed', 'not-started', 'unverified'),
        componentIds: [],
      }),
    ],
  }
}

describe('validateCatalog', () => {
  it('reports duplicate IDs, unknown references, duplicate preview IDs and missing previews', () => {
    const catalog = makeCatalog()
    catalog.components.push(component('button'))
    catalog.components.push(
      component('bad-previews', {
        previews: [
          { id: 'same', title: 'A', component: preview },
          { id: 'same', title: 'B', component: preview },
        ],
      }),
    )
    catalog.components.push(component('no-preview', { previews: [] }))
    catalog.scenarios.push(scenario('image-library'))
    catalog.scenarios[1].componentIds = ['missing']
    catalog.pages = [
      { id: 'overview', title: '冲突', component: preview },
      { id: 'foundations', title: '基础', component: preview },
      { id: 'foundations', title: '重复', component: preview },
    ]

    const codes = validateCatalog(catalog).map((issue) => issue.code)

    expect(codes).toContain('duplicate-component-id')
    expect(codes).toContain('duplicate-scenario-id')
    expect(codes).toContain('duplicate-preview-id')
    expect(codes).toContain('missing-previews')
    expect(codes).toContain('unknown-component-ref')
    expect(codes).toContain('reserved-page-id')
    expect(codes).toContain('duplicate-page-id')
  })

  it('accepts a structurally valid catalog without errors', () => {
    const issues = validateCatalog(makeCatalog())
    expect(issues.filter((issue) => issue.severity === 'error')).toEqual([])
  })
})

describe('summarizeCatalog', () => {
  it('counts design, implementation and drift progress', () => {
    const summary = summarizeCatalog(makeCatalog())

    expect(summary.components.total).toBe(4)
    expect(summary.scenarios.total).toBe(3)
    expect(summary.components.design['in-review']).toBe(1)
    expect(summary.components.design.approved).toBe(3)
    expect(summary.components.implementation.implemented).toBe(2)
    expect(summary.components.implementation.verified).toBe(1)
    expect(summary.pendingReview).toBe(2)
    expect(summary.approved).toBe(4)
    expect(summary.implemented).toBe(4)
    expect(summary.drifted).toBe(1)
  })
})

describe('buildReviewModel', () => {
  it('derives component usage from scenarios and keeps validation issues', () => {
    const catalog = makeCatalog()
    catalog.scenarios[0].componentIds = ['button', 'filter-bar', 'unknown']
    const model = buildReviewModel(catalog)

    expect(model.componentById.get('button')?.name).toBe('按钮')
    expect(model.scenariosByComponent.get('filter-bar')?.map((item) => item.id)).toEqual([
      'image-library',
      'search',
    ])
    expect(model.scenariosByComponent.get('approved-pending')).toEqual([])
    expect(model.scenariosByComponent.get('unknown')).toBeUndefined()
    expect(model.issues.map((issue) => issue.code)).toContain('unknown-component-ref')
  })
})

describe('filters', () => {
  it('filters components by search, state and category', () => {
    const catalog = makeCatalog()
    const ids = (filter: Parameters<typeof filterComponents>[1]) =>
      filterComponents(catalog.components, filter).map((item) => item.id)

    expect(ids({ search: 'FILTER' })).toEqual(['filter-bar'])
    expect(ids({ design: 'unapproved' })).toEqual(['button'])
    expect(ids({ design: 'approved' })).toEqual(['filter-bar', 'drifted-card', 'approved-pending'])
    expect(ids({ implementation: 'implemented' })).toEqual(['button', 'drifted-card'])
    expect(ids({ consistency: 'drifted' })).toEqual(['drifted-card'])
    expect(ids({ category: '复合组件' })).toEqual([
      'filter-bar',
      'drifted-card',
      'approved-pending',
    ])
  })

  it('filters scenarios by search and state', () => {
    const catalog = makeCatalog()
    const ids = (filter: Parameters<typeof filterScenarios>[1]) =>
      filterScenarios(catalog.scenarios, filter).map((item) => item.id)

    expect(ids({ search: '搜索' })).toEqual(['search'])
    expect(ids({ design: 'unapproved' })).toEqual(['search', 'empty'])
    expect(ids({ implementation: 'implemented' })).toEqual(['image-library'])
    expect(ids({ design: 'approved' })).toEqual(['image-library'])
  })
})
