import { defineComponent, h } from 'vue'
import { describe, expect, it } from 'vitest'

import {
  buildReviewModel,
  filterComponents,
  filterScenarios,
  getComponentGaps,
  getScenarioGaps,
  summarizeCatalog,
  validateCatalog,
} from '../src/model'
import type {
  ComponentReviewEntry,
  DesignReviewCatalog,
  ScenarioReviewEntry,
} from '../src/types'

const preview = defineComponent({ setup: () => () => h('div') })

function component(
  id: string,
  overrides: Partial<ComponentReviewEntry> = {},
): ComponentReviewEntry {
  return {
    id,
    name: id,
    category: '基础控件',
    previews: [{ id: 'default', title: '默认', component: preview }],
    anatomy: ['结构'],
    variants: ['变体'],
    states: ['状态'],
    specs: ['规格'],
    interactions: ['交互'],
    adaptations: ['适配'],
    edgeCases: ['边界'],
    contentGuidelines: ['内容'],
    usage: { use: ['使用'], avoid: ['避免'] },
    implementation: { paths: [`src/components/${id}.vue`] },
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
    previews: [{ id: 'default', title: '默认', component: preview }],
    entry: '入口说明',
    steps: [{ title: '第一步' }],
    branches: ['分支'],
    exitPaths: ['退出'],
    componentIds: [],
    implementation: { paths: [`src/views/${id}.vue`] },
    ...overrides,
  }
}

function makeCatalog(): DesignReviewCatalog {
  return {
    project: { name: '示例项目' },
    components: [
      component('a', { name: '完整组件', category: '基础控件' }),
      component('b', {
        name: '缺落地组件',
        category: '复合组件',
        implementation: undefined,
      }),
      component('c', {
        name: '未用组件',
        category: '复合组件',
        implementation: undefined,
      }),
      component('d', {
        name: '缺规范组件',
        category: '复合组件',
        edgeCases: [],
        contentGuidelines: [],
        implementation: undefined,
      }),
    ],
    scenarios: [
      scenario('s1', {
        title: '完整场景',
        componentIds: ['a', 'b'],
      }),
      scenario('s2', {
        title: '待补场景',
        previews: [],
        entry: undefined,
        steps: [],
        branches: [],
        exitPaths: [],
        componentIds: [],
        implementation: undefined,
      }),
    ],
    pages: [{ id: 'foundations', title: '设计基础', component: preview }],
  }
}

describe('catalog gaps', () => {
  it('lists missing component fields and treats a complete entry as complete', () => {
    expect(getComponentGaps(component('complete'))).toEqual([])
    expect(getComponentGaps({ id: 'sparse', name: '稀疏' })).toEqual([
      { code: 'missing-previews', label: '缺少预览' },
      { code: 'component-anatomy', label: '缺少结构与解剖' },
      { code: 'component-variants', label: '缺少变体' },
      { code: 'component-states', label: '缺少状态' },
      { code: 'component-specs', label: '缺少视觉规格' },
      { code: 'component-interactions', label: '缺少交互说明' },
      { code: 'component-adaptations', label: '缺少适配说明' },
      { code: 'component-edge-cases', label: '缺少边界情况' },
      { code: 'component-content-guidelines', label: '缺少内容规范' },
      { code: 'component-usage', label: '缺少使用边界' },
      { code: 'missing-implementation', label: '未登记落地位置' },
    ])
    expect(
      getComponentGaps(
        component('partial', {
          previews: [],
          specs: [],
          usage: { use: ['只写了使用'] },
          implementation: undefined,
        }),
      ).map((gap) => gap.code),
    ).toEqual([
      'missing-previews',
      'component-specs',
      'component-usage',
      'missing-implementation',
    ])
  })

  it('lists missing scenario fields and treats a complete scenario as complete', () => {
    expect(getScenarioGaps(scenario('complete', { componentIds: ['a'] }))).toEqual([])
    expect(getScenarioGaps({ id: 'sparse', title: '稀疏' })).toEqual([
      { code: 'missing-previews', label: '缺少预览' },
      { code: 'scenario-entry', label: '缺少入口说明' },
      { code: 'scenario-steps', label: '缺少主流程' },
      { code: 'scenario-branches', label: '缺少关键分支' },
      { code: 'scenario-exit-paths', label: '缺少退出路径' },
      { code: 'scenario-components', label: '未关联组件' },
      { code: 'missing-implementation', label: '未登记落地位置' },
    ])
  })

  it('summarizes completeness and coverage without review states', () => {
    expect(summarizeCatalog(makeCatalog())).toEqual({
      components: { total: 4 },
      scenarios: { total: 2 },
      componentDocGaps: 1,
      scenarioFlowGaps: 1,
      missingPreviews: { components: 0, scenarios: 1 },
      missingImplementation: { components: 3, scenarios: 1 },
      unusedComponents: 2,
      scenariosWithoutComponents: 1,
    })
  })
})

describe('review catalog validation', () => {
  it('does not treat missing previews or fields as structural errors', () => {
    expect(validateCatalog(makeCatalog())).toEqual([])
  })

  it('reports duplicate ids, preview ids, unknown refs and page ids', () => {
    const catalog: DesignReviewCatalog = {
      project: { name: '坏目录' },
      components: [
        component('dup', {
          previews: [
            { id: 'same', title: 'A', component: preview },
            { id: 'same', title: 'B', component: preview },
          ],
        }),
        component('dup'),
      ],
      scenarios: [scenario('s1', { componentIds: ['ghost'] }), scenario('s1')],
      pages: [
        { id: 'overview', title: '保留', component: preview },
        { id: 'same-page', title: '一', component: preview },
        { id: 'same-page', title: '二', component: preview },
      ],
    }
    const issues = validateCatalog(catalog)
    const codes = issues.map((issue) => issue.code)
    expect(codes).toEqual(
      expect.arrayContaining([
        'duplicate-component-id',
        'duplicate-preview-id',
        'duplicate-scenario-id',
        'unknown-component-ref',
        'reserved-page-id',
        'duplicate-page-id',
      ]),
    )
    expect(issues.every((issue) => issue.severity === 'error')).toBe(true)
    expect(codes).not.toContain('missing-previews')
  })
})

describe('review model and filters', () => {
  it('derives usage maps and leaves the summary available', () => {
    const model = buildReviewModel(makeCatalog())
    expect(model.componentById.get('a')?.name).toBe('完整组件')
    expect(model.scenarioById.get('s1')?.title).toBe('完整场景')
    expect(model.scenariosByComponent.get('a')?.map((item) => item.id)).toEqual(['s1'])
    expect(model.scenariosByComponent.get('b')?.map((item) => item.id)).toEqual(['s1'])
    expect(model.scenariosByComponent.get('c')).toEqual([])
    expect(model.issues).toEqual([])
    expect(model.summary.missingPreviews.scenarios).toBe(1)
  })

  it('filters components by search, category and completeness', () => {
    const components = makeCatalog().components
    expect(filterComponents(components).map((item) => item.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(filterComponents(components, { search: '缺规范' }).map((item) => item.id)).toEqual(['d'])
    expect(filterComponents(components, { category: '基础控件' }).map((item) => item.id)).toEqual(['a'])
    expect(filterComponents(components, { category: '复合组件' }).map((item) => item.id)).toEqual(['b', 'c', 'd'])
    expect(filterComponents(components, { completeness: 'gaps' }).map((item) => item.id)).toEqual([
      'b',
      'c',
      'd',
    ])
    expect(
      filterComponents(components, { completeness: 'complete' }).map((item) => item.id),
    ).toEqual(['a'])
  })

  it('filters scenarios by search and completeness', () => {
    const scenarios = makeCatalog().scenarios
    expect(filterScenarios(scenarios, { search: '待补' }).map((item) => item.id)).toEqual(['s2'])
    expect(filterScenarios(scenarios, { completeness: 'gaps' }).map((item) => item.id)).toEqual([
      's2',
    ])
    expect(
      filterScenarios(scenarios, { completeness: 'complete' }).map((item) => item.id),
    ).toEqual(['s1'])
  })
})
