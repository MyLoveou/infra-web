import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DesignReviewApp, useDesignReview } from '../src'
import type {
  ComponentReviewEntry,
  ConsistencyStatus,
  DesignReviewAdapters,
  DesignReviewCatalog,
  DesignStatus,
  ImplementationStatus,
  ReviewState,
  ReviewThemeOption,
  ScenarioReviewEntry,
} from '../src'

enableAutoUnmount(afterEach)

function state(
  design: DesignStatus = 'draft',
  implementation: ImplementationStatus = 'not-started',
  consistency: ConsistencyStatus = 'unverified',
): ReviewState {
  return { design, implementation, consistency }
}

const PlainPreview = defineComponent({
  setup: () => () => h('button', { class: 'plain-preview', type: 'button' }, 'preview'),
})

const EmptyStatePreview = defineComponent({
  setup: () => () => h('p', { class: 'empty-preview' }, '空库预览'),
})

const ProbePreview = defineComponent({
  setup() {
    const { theme, viewport, reducedMotion } = useDesignReview()
    return () =>
      h(
        'div',
        { class: 'probe' },
        `${theme.value?.id ?? 'none'}|${viewport.value.width}|${reducedMotion.value}`,
      )
  },
})

const StatefulPreview = defineComponent({
  name: 'StatefulPreview',
  setup() {
    const count = ref(0)
    return () => h('button', { type: 'button', class: 'stateful-preview', onClick: () => (count.value += 1) }, String(count.value))
  },
})

const MotionProbePreview = defineComponent({
  setup() {
    const { motionMode, motionScale, reducedMotion } = useDesignReview()
    return () =>
      h(
        'div',
        { class: 'motion-probe' },
        `${motionMode.value}|${motionScale.value}|${reducedMotion.value}`,
      )
  },
})

const FoundationsPage = defineComponent({
  setup() {
    const { theme, viewport, openComponent } = useDesignReview()
    return () =>
      h('section', { class: 'foundations-probe' }, [
        h('p', { class: 'probe-theme' }, theme.value?.id ?? 'none'),
        h('p', { class: 'probe-width' }, String(viewport.value.width)),
        h(
          'button',
          {
            type: 'button',
            class: 'foundation-open-button',
            onClick: () => openComponent('button'),
          },
          '打开按钮组件',
        ),
      ])
  },
})

function component(
  id: string,
  overrides: Partial<ComponentReviewEntry> = {},
): ComponentReviewEntry {
  return {
    id,
    name: id,
    previews: [{ id: 'default', title: '默认', component: PlainPreview }],
    status: state(),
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
    previews: [{ id: 'default', title: '默认', component: PlainPreview }],
    status: state(),
    ...overrides,
  }
}

function makeCatalog(): DesignReviewCatalog {
  return {
    project: { name: '示例项目', description: '只有基础设施，没有内置设计内容。', version: '1.0.0' },
    components: [
      component('button', {
        name: '按钮',
        category: '基础控件',
        status: state('in-review', 'implemented', 'unverified'),
        variants: ['主按钮', '次按钮'],
        states: ['默认', '禁用'],
        specs: ['圆角 8px'],
        usage: { use: ['主要操作'], avoid: ['同级多个主按钮'] },
        implementation: { paths: ['src/components/Button.vue'], notes: '当前为旧样式' },
      }),
      component('filter-bar', {
        name: '筛选条',
        category: '复合组件',
        status: state('approved', 'verified', 'consistent'),
        previews: [{ id: 'default', title: '默认', component: ProbePreview }],
        implementation: { paths: ['src/components/FilterBar.vue'] },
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
        fidelity: 'page',
        entry: '侧栏进入图片库',
        steps: [{ title: '打开图片库', description: '加载照片流' }, { title: '选择照片' }],
        branches: ['打开查看器'],
        exitPaths: ['关闭查看器'],
        implementation: { paths: ['src/views/Library.vue'] },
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
    pages: [{ id: 'foundations', title: '设计基础', component: FoundationsPage }],
  }
}

function makeHarness(): {
  adapters: DesignReviewAdapters
  onThemeChange: ReturnType<typeof vi.fn>
  onViewportChange: ReturnType<typeof vi.fn>
  onReducedMotionChange: ReturnType<typeof vi.fn>
} {
  const onThemeChange = vi.fn()
  const onViewportChange = vi.fn()
  const onReducedMotionChange = vi.fn()
  const themes: ReviewThemeOption[] = [
    { id: 'light', label: '浅色', mode: 'light' },
    { id: 'dark', label: '深色', mode: 'dark' },
  ]
  return {
    onThemeChange,
    onViewportChange,
    onReducedMotionChange,
    adapters: {
      themes,
      defaultTheme: 'light',
      onThemeChange,
      viewports: [
        { id: 'wide', label: '宽屏', width: 1440, hint: '宽屏提示：侧栏与信息栏同时显示。' },
        { id: 'narrow', label: '窄屏', width: 390, hint: '窄屏提示：侧栏隐藏，信息栏下移。' },
        { id: 'fit', label: '适应容器', width: 0, fit: true },
      ],
      defaultViewport: 'wide',
      onViewportChange,
      initialReducedMotion: false,
      onReducedMotionChange,
    },
  }
}

function mountApp() {
  const harness = makeHarness()
  const wrapper = mount(DesignReviewApp, {
    props: { catalog: makeCatalog(), adapters: harness.adapters, syncLocation: false },
  })
  return { wrapper, ...harness }
}

describe('DesignReviewApp overview', () => {
  it('renders project facts, progress metrics and initial adapter state', () => {
    const { wrapper, onThemeChange, onViewportChange, onReducedMotionChange } = mountApp()

    expect(wrapper.text()).toContain('示例项目')
    expect(wrapper.get('[data-testid="metric-scenarios"] .dr-metric__value').text()).toBe('3')
    expect(wrapper.get('[data-testid="metric-components"] .dr-metric__value').text()).toBe('4')
    expect(wrapper.get('[data-testid="metric-pending"] .dr-metric__value').text()).toBe('2')
    expect(wrapper.get('[data-testid="metric-approved"] .dr-metric__value').text()).toBe('4')
    expect(wrapper.get('[data-testid="metric-implemented"] .dr-metric__value').text()).toBe('4')
    expect(wrapper.get('[data-testid="metric-drifted"] .dr-metric__value').text()).toBe('1')
    expect(wrapper.get('[data-testid="metric-pending-breakdown"]').text()).toBe(
      '组件 1 · 场景 1',
    )
    expect(wrapper.get('[data-testid="metric-approved-breakdown"]').text()).toBe(
      '组件 3 · 场景 1',
    )
    expect(wrapper.get('[data-testid="metric-implemented-breakdown"]').text()).toBe(
      '组件 3 · 场景 1',
    )
    expect(wrapper.get('[data-testid="metric-drifted-breakdown"]').text()).toBe(
      '组件 1 · 场景 0',
    )
    expect(wrapper.find('[data-testid="overview-component-button"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="overview-scenario-search"]').exists()).toBe(true)
    expect(wrapper.findAll('.dr-nav__item').map((item) => item.text())).toEqual([
      '总览',
      '设计基础',
      '应用场景',
      '组件设计',
      '覆盖与实现',
    ])
    expect(onThemeChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'light', mode: 'light' }),
    )
    expect(onViewportChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'wide', width: 1440 }),
    )
    expect(onReducedMotionChange).toHaveBeenLastCalledWith(false)
  })
})

describe('DesignReviewApp component review', () => {
  it('navigates between scenarios and components and drives preview controls', async () => {
    const { wrapper, onThemeChange, onViewportChange, onReducedMotionChange } = mountApp()

    await wrapper.get('[data-testid="nav-components"]').trigger('click')
    expect(wrapper.findAll('[data-testid^="component-item-"]')).toHaveLength(4)

    await wrapper.get('[data-testid="component-item-filter-bar"]').trigger('click')
    expect(wrapper.get('h2').text()).toBe('筛选条')
    expect(wrapper.get('.probe').text()).toBe('light|1440|false')
    expect(wrapper.get('[data-testid="preview-canvas"]').attributes('style')).toContain(
      'width: 1440px',
    )
    expect(wrapper.get('[data-testid="preview-readout"] [data-readout="design"]').text()).toBe(
      '1440px',
    )
    expect(wrapper.get('[data-testid="preview-readout"]').text()).toContain('宽屏提示')
    expect(wrapper.text()).toContain('src/components/FilterBar.vue')

    await wrapper.get('[data-testid="theme-select"]').setValue('dark')
    expect(wrapper.attributes('data-review-color-scheme')).toBe('dark')
    expect(wrapper.get('.probe').text()).toBe('dark|1440|false')
    expect(onThemeChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'dark', mode: 'dark' }),
    )

    await wrapper.get('[data-testid="viewport-select"]').setValue('narrow')
    expect(wrapper.get('.probe').text()).toBe('dark|390|false')
    expect(wrapper.get('[data-testid="preview-canvas"]').attributes('style')).toContain(
      'width: 390px',
    )
    expect(wrapper.get('[data-testid="preview-readout"]').text()).toContain('窄屏提示')
    expect(onViewportChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'narrow', width: 390 }),
    )

    await wrapper.get('[data-testid="motion-select"]').setValue('reduce')
    expect(wrapper.get('.probe').text()).toBe('dark|390|true')
    expect(
      wrapper.get('[data-testid="preview-canvas"]').attributes('data-review-reduced-motion'),
    ).toBe('true')
    expect(onReducedMotionChange).toHaveBeenLastCalledWith(true)

    await wrapper.get('[data-testid="component-scenario-image-library"]').trigger('click')
    expect(wrapper.get('h2').text()).toBe('图片库浏览')
    expect(wrapper.text()).toContain('关闭查看器')

    await wrapper.get('[data-testid="scenario-component-filter-bar"]').trigger('click')
    expect(wrapper.get('h2').text()).toBe('筛选条')

    await wrapper.get('[data-testid="back-to-components"]').trigger('click')
    expect(wrapper.findAll('[data-testid^="component-item-"]')).toHaveLength(4)
  })

  it('filters components by search and by the unapproved view', async () => {
    const { wrapper } = mountApp()
    await wrapper.get('[data-testid="nav-components"]').trigger('click')

    await wrapper.get('[data-testid="components-search"]').setValue('filter')
    expect(wrapper.findAll('[data-testid^="component-item-"]').map((item) => item.attributes('data-testid'))).toEqual([
      'component-item-filter-bar',
    ])

    await wrapper.get('[data-testid="components-search"]').setValue('不存在')
    expect(wrapper.text()).toContain('没有符合筛选条件的组件。')

    await wrapper.get('[data-testid="components-search"]').setValue('')
    await wrapper.get('[data-testid="components-design"]').setValue('unapproved')
    expect(wrapper.findAll('[data-testid^="component-item-"]').map((item) => item.attributes('data-testid'))).toEqual([
      'component-item-button',
    ])
  })

  it('keeps preview state when the theme or viewport changes', async () => {
    const catalog = makeCatalog()
    catalog.components[0].previews = [
      { id: 'stateful', title: '有状态预览', component: StatefulPreview },
    ]
    const harness = makeHarness()
    const wrapper = mount(DesignReviewApp, {
      props: { catalog, adapters: harness.adapters, syncLocation: false },
    })

    await wrapper.get('[data-testid="nav-components"]').trigger('click')
    await wrapper.get('[data-testid="component-item-button"]').trigger('click')
    await wrapper.get('.stateful-preview').trigger('click')
    expect(wrapper.get('.stateful-preview').text()).toBe('1')

    await wrapper.get('[data-testid="theme-select"]').setValue('dark')
    expect(wrapper.get('[data-testid="preview-canvas"]').attributes('data-review-theme')).toBe('dark')
    expect(wrapper.get('.stateful-preview').text()).toBe('1')

    await wrapper.get('[data-testid="viewport-select"]').setValue('narrow')
    expect(wrapper.get('[data-testid="preview-canvas"]').attributes('style')).toContain('width: 390px')
    expect(wrapper.get('.stateful-preview').text()).toBe('1')
  })

  it('switches scenario states with tabs and can expand all previews', async () => {
    const catalog = makeCatalog()
    catalog.scenarios[0].previews = [
      { id: 'content', title: '有内容', component: PlainPreview },
      { id: 'empty', title: '空库', component: EmptyStatePreview },
      { id: 'loading', title: '加载中', component: PlainPreview },
    ]
    const harness = makeHarness()
    const wrapper = mount(DesignReviewApp, {
      props: { catalog, adapters: harness.adapters, syncLocation: false },
    })

    await wrapper.get('[data-testid="nav-scenarios"]').trigger('click')
    await wrapper.get('[data-testid="scenario-item-image-library"]').trigger('click')
    expect(wrapper.findAll('[data-testid="preview-stage"]')).toHaveLength(1)
    expect(wrapper.text()).not.toContain('空库预览')

    await wrapper.get('[data-testid="scenario-preview-tab-empty"]').trigger('click')
    expect(wrapper.findAll('[data-testid="preview-stage"]')).toHaveLength(1)
    expect(wrapper.text()).toContain('空库预览')

    await wrapper.get('[data-testid="scenario-preview-toggle"]').trigger('click')
    expect(wrapper.findAll('[data-testid="preview-stage"]')).toHaveLength(3)

    await wrapper.get('[data-testid="scenario-preview-tab-content"]').trigger('click')
    expect(wrapper.findAll('[data-testid="preview-stage"]')).toHaveLength(1)
    expect(wrapper.text()).not.toContain('空库预览')
  })

  it('fills the preview container when the fit viewport is selected', async () => {
    const { wrapper } = mountApp()
    await wrapper.get('[data-testid="nav-components"]').trigger('click')
    await wrapper.get('[data-testid="component-item-filter-bar"]').trigger('click')

    await wrapper.get('[data-testid="viewport-select"]').setValue('fit')
    const canvas = wrapper.get('[data-testid="preview-canvas"]')
    expect(canvas.attributes('style')).toContain('width: 100%')
    expect(canvas.attributes('data-review-fit')).toBe('true')
    expect(canvas.attributes('data-review-viewport')).toBe('fit')
    expect(wrapper.get('[data-testid="zoom-select"]').attributes('disabled')).toBeDefined()
  })

  it('uses the scaled readout by default and can switch to actual size', async () => {
    const { wrapper } = mountApp()
    await wrapper.get('[data-testid="nav-components"]').trigger('click')
    await wrapper.get('[data-testid="component-item-filter-bar"]').trigger('click')

    const canvas = wrapper.get('[data-testid="preview-canvas"]')
    const readout = wrapper.get('[data-testid="preview-readout"]')
    expect(canvas.attributes('data-review-zoom')).toBe('scale')
    expect(readout.get('[data-readout="design"]').text()).toBe('1440px')
    expect(readout.get('[data-readout="scale"]').text()).toBe('100%')

    await wrapper.get('[data-testid="zoom-select"]').setValue('actual')
    expect(canvas.attributes('data-review-zoom')).toBe('actual')
    expect(readout.text()).toContain('原始大小：按设计宽度显示')
  })

  it('offers slow and reduced motion through the preview context', async () => {
    const catalog = makeCatalog()
    catalog.components[0].previews = [
      { id: 'motion', title: '动效', component: MotionProbePreview },
    ]
    const harness = makeHarness()
    const wrapper = mount(DesignReviewApp, {
      props: { catalog, adapters: harness.adapters, syncLocation: false },
    })
    await wrapper.get('[data-testid="nav-components"]').trigger('click')
    await wrapper.get('[data-testid="component-item-button"]').trigger('click')

    expect(wrapper.get('.motion-probe').text()).toBe('normal|1|false')
    expect(wrapper.get('[data-testid="preview-readout"]').text()).toContain('正常 1×')

    await wrapper.get('[data-testid="motion-select"]').setValue('slow')
    expect(wrapper.get('.motion-probe').text()).toBe('slow|2|false')
    expect(wrapper.get('[data-testid="preview-canvas"]').attributes('data-review-motion')).toBe('slow')
    expect(wrapper.get('[data-testid="preview-readout"]').text()).toContain('慢放 2×')
    expect(harness.onReducedMotionChange).toHaveBeenLastCalledWith(false)

    await wrapper.get('[data-testid="motion-select"]').setValue('reduce')
    expect(wrapper.get('.motion-probe').text()).toBe('reduce|0.01|true')
    expect(wrapper.get('[data-testid="preview-readout"]').text()).toContain('减少')
    expect(harness.onReducedMotionChange).toHaveBeenLastCalledWith(true)
  })

  it('shares compact list density between the component and scenario lists', async () => {
    const { wrapper } = mountApp()
    await wrapper.get('[data-testid="nav-components"]').trigger('click')
    expect(wrapper.get('.dr-entry-list').classes()).not.toContain('dr-entry-list--compact')

    await wrapper.get('[data-testid="density-select"]').setValue('compact')
    expect(wrapper.get('.dr-entry-list').classes()).toContain('dr-entry-list--compact')

    await wrapper.get('[data-testid="nav-scenarios"]').trigger('click')
    expect(wrapper.get('.dr-entry-list').classes()).toContain('dr-entry-list--compact')
  })
})

describe('DesignReviewApp custom pages and coverage', () => {
  it('lets project pages use review context and navigate into the catalog', async () => {
    const { wrapper } = mountApp()

    await wrapper.get('[data-testid="nav-page-foundations"]').trigger('click')
    expect(wrapper.get('.foundations-probe').text()).toContain('light')
    expect(wrapper.get('.probe-width').text()).toBe('1440')

    await wrapper.get('[data-testid="theme-select"]').setValue('dark')
    expect(wrapper.get('.probe-theme').text()).toBe('dark')

    await wrapper.get('.foundation-open-button').trigger('click')
    expect(wrapper.get('h2').text()).toBe('按钮')
  })

  it('derives coverage lists from the project catalog', async () => {
    const { wrapper } = mountApp()
    await wrapper.get('[data-testid="nav-coverage"]').trigger('click')

    const unused = wrapper.get('[data-testid="coverage-unused-components"]').text()
    expect(unused).toContain('卡片')
    expect(unused).toContain('信息栏')
    expect(wrapper.get('[data-testid="coverage-approved-unimplemented"]').text()).toContain('信息栏')
    expect(wrapper.get('[data-testid="coverage-implemented-not-approved"]').text()).toContain('按钮')
    expect(wrapper.get('[data-testid="coverage-implemented-unverified"]').text()).toContain('按钮')
    expect(wrapper.get('[data-testid="coverage-scenarios-without-components"]').text()).toContain('空场景')
    expect(wrapper.get('[data-testid="coverage-drifted-breakdown"]').text()).toBe('组件 1 · 场景 0')
    expect(wrapper.text()).toContain('目录校验通过')
  })

  it('lists drifted entries even before implementation and keeps unverified separate', async () => {
    const catalog = makeCatalog()
    catalog.components.push(
      component('draft-drift', {
        name: '草稿漂移',
        status: state('draft', 'not-started', 'drifted'),
      }),
    )
    const harness = makeHarness()
    const wrapper = mount(DesignReviewApp, {
      props: { catalog, adapters: harness.adapters, syncLocation: false },
    })
    await wrapper.get('[data-testid="nav-coverage"]').trigger('click')

    const drifted = wrapper.get('[data-testid="coverage-drifted"]').text()
    expect(drifted).toContain('草稿漂移')
    expect(drifted).toContain('卡片')

    const unverified = wrapper.get('[data-testid="coverage-implemented-unverified"]').text()
    expect(unverified).toContain('按钮')
    expect(unverified).not.toContain('卡片')
    expect(wrapper.get('[data-testid="coverage-drifted-breakdown"]').text()).toBe('组件 2 · 场景 0')
  })
})

describe('DesignReviewApp URL state', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('restores view, selection and preview controls from a deep link', () => {
    window.history.replaceState(
      null,
      '',
      '/#/components/filter-bar?theme=dark&viewport=narrow&zoom=actual&motion=reduce&density=compact',
    )
    const harness = makeHarness()
    const wrapper = mount(DesignReviewApp, {
      props: { catalog: makeCatalog(), adapters: harness.adapters },
    })

    expect(wrapper.get('h2').text()).toBe('筛选条')
    expect(wrapper.get('.probe').text()).toBe('dark|390|true')
    expect((wrapper.get('[data-testid="theme-select"]').element as HTMLSelectElement).value).toBe('dark')
    expect((wrapper.get('[data-testid="viewport-select"]').element as HTMLSelectElement).value).toBe('narrow')
    expect((wrapper.get('[data-testid="zoom-select"]').element as HTMLSelectElement).value).toBe('actual')
    expect((wrapper.get('[data-testid="density-select"]').element as HTMLSelectElement).value).toBe('compact')
    expect((wrapper.get('[data-testid="motion-select"]').element as HTMLSelectElement).value).toBe('reduce')
    expect(harness.onThemeChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'dark' }),
    )
    expect(harness.onViewportChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'narrow', width: 390 }),
    )
    expect(harness.onReducedMotionChange).toHaveBeenLastCalledWith(true)
  })

  it('writes navigation and control state to the URL and follows hash changes', async () => {
    window.history.replaceState(null, '', '/')
    const harness = makeHarness()
    const wrapper = mount(DesignReviewApp, {
      props: { catalog: makeCatalog(), adapters: harness.adapters },
    })

    await wrapper.get('[data-testid="nav-components"]').trigger('click')
    expect(window.location.hash).toBe(
      '#/components?theme=light&viewport=wide&zoom=scale&motion=full&density=comfortable',
    )

    await wrapper.get('[data-testid="component-item-button"]').trigger('click')
    expect(window.location.hash).toBe(
      '#/components/button?theme=light&viewport=wide&zoom=scale&motion=full&density=comfortable',
    )

    await wrapper.get('[data-testid="density-select"]').setValue('compact')
    expect(window.location.hash).toBe(
      '#/components/button?theme=light&viewport=wide&zoom=scale&motion=full&density=compact',
    )

    await wrapper.get('[data-testid="theme-select"]').setValue('dark')
    expect(window.location.hash).toBe(
      '#/components/button?theme=dark&viewport=wide&zoom=scale&motion=full&density=compact',
    )

    await wrapper.get('[data-testid="zoom-select"]').setValue('actual')
    expect(window.location.hash).toBe(
      '#/components/button?theme=dark&viewport=wide&zoom=actual&motion=full&density=compact',
    )

    await wrapper.get('[data-testid="motion-select"]').setValue('slow')
    expect(window.location.hash).toBe(
      '#/components/button?theme=dark&viewport=wide&zoom=actual&motion=slow&density=compact',
    )

    window.history.replaceState(
      null,
      '',
      '/#/scenarios/search?theme=light&viewport=narrow&zoom=scale&motion=reduce&density=comfortable',
    )
    window.dispatchEvent(new Event('hashchange'))
    await nextTick()

    expect(wrapper.get('h2').text()).toBe('搜索与筛选')
    expect((wrapper.get('[data-testid="theme-select"]').element as HTMLSelectElement).value).toBe('light')
    expect((wrapper.get('[data-testid="viewport-select"]').element as HTMLSelectElement).value).toBe('narrow')
    expect((wrapper.get('[data-testid="zoom-select"]').element as HTMLSelectElement).value).toBe('scale')
    expect((wrapper.get('[data-testid="density-select"]').element as HTMLSelectElement).value).toBe('comfortable')
    expect((wrapper.get('[data-testid="motion-select"]').element as HTMLSelectElement).value).toBe('reduce')
  })
})
