<script setup lang="ts">
import { computed } from 'vue'

import GapList from '../components/GapList.vue'
import { getComponentGaps, getScenarioGaps } from '../model'
import type { ReviewGap, ReviewModel } from '../types'

interface OverviewItem {
  kind: 'component' | 'scenario'
  id: string
  title: string
  gaps: ReviewGap[]
}

interface OverviewMetric {
  id: 'scenarios' | 'components' | 'component-gaps' | 'scenario-gaps' | 'previews' | 'implementation'
  label: string
  value: number
  breakdown?: { components: number; scenarios: number }
  warning?: boolean
}

const props = defineProps<{
  model: ReviewModel
}>()

const emit = defineEmits<{
  (event: 'open-component', id: string): void
  (event: 'open-scenario', id: string): void
  (event: 'open-coverage'): void
}>()

const allItems = computed<OverviewItem[]>(() => [
  ...props.model.catalog.components.map((component) => ({
    kind: 'component' as const,
    id: component.id,
    title: component.name,
    gaps: getComponentGaps(component),
  })),
  ...props.model.catalog.scenarios.map((scenario) => ({
    kind: 'scenario' as const,
    id: scenario.id,
    title: scenario.title,
    gaps: getScenarioGaps(scenario),
  })),
])

function sortByGapCount(items: OverviewItem[]): OverviewItem[] {
  return [...items].sort(
    (left, right) =>
      right.gaps.length - left.gaps.length || left.title.localeCompare(right.title, 'zh-Hans-CN'),
  )
}

const contentTodo = computed(() =>
  sortByGapCount(
    allItems.value.filter((item) =>
      item.gaps.some((gap) => gap.code !== 'missing-implementation'),
    ),
  ),
)

const implementationTodo = computed(() =>
  sortByGapCount(
    allItems.value.filter((item) =>
      item.gaps.some((gap) => gap.code === 'missing-implementation'),
    ),
  ),
)

const metrics = computed<OverviewMetric[]>(() => {
  const summary = props.model.summary
  const previews = summary.missingPreviews.components + summary.missingPreviews.scenarios
  const implementation =
    summary.missingImplementation.components + summary.missingImplementation.scenarios
  return [
    { id: 'scenarios', label: '应用场景', value: summary.scenarios.total },
    { id: 'components', label: '组件', value: summary.components.total },
    {
      id: 'component-gaps',
      label: '组件规范待补',
      value: summary.componentDocGaps,
      warning: summary.componentDocGaps > 0,
    },
    {
      id: 'scenario-gaps',
      label: '场景流程待补',
      value: summary.scenarioFlowGaps,
      warning: summary.scenarioFlowGaps > 0,
    },
    {
      id: 'previews',
      label: '缺少预览',
      value: previews,
      breakdown: summary.missingPreviews,
      warning: previews > 0,
    },
    {
      id: 'implementation',
      label: '未登记落地位置',
      value: implementation,
      breakdown: summary.missingImplementation,
      warning: implementation > 0,
    },
  ]
})

function contentGaps(item: OverviewItem): ReviewGap[] {
  return item.gaps.filter((gap) => gap.code !== 'missing-implementation')
}

function implementationGaps(item: OverviewItem): ReviewGap[] {
  return item.gaps.filter((gap) => gap.code === 'missing-implementation')
}

function openItem(item: OverviewItem): void {
  if (item.kind === 'component') {
    emit('open-component', item.id)
  } else {
    emit('open-scenario', item.id)
  }
}
</script>

<template>
  <div class="dr-view dr-overview">
    <header class="dr-view__head">
      <p class="dr-kicker">OVERVIEW</p>
      <h2 class="dr-view__title">总览与进度</h2>
      <p class="dr-view__lead">
        只读汇总 catalog 字段的完整度。“字段完整”只表示条目该写的字段都写了，不代表设计已通过、实现已验证或代码与规范一致；这些判断由你给出结论后，再由人或 AI 修改代码与目录。
      </p>
    </header>

    <div v-if="props.model.issues.length" class="dr-alert">
      <div>
        <strong>目录存在 {{ props.model.issues.length }} 个问题</strong>
        <p>ID 重复、引用缺失等问题会让完整度统计失去意义，请在目录源里修正。</p>
      </div>
      <button
        type="button"
        class="dr-button dr-button--ghost"
        data-testid="overview-open-issues"
        @click="emit('open-coverage')"
      >
        查看目录问题
      </button>
    </div>

    <div class="dr-metrics" aria-label="目录完整度指标">
      <div
        v-for="metric in metrics"
        :key="metric.id"
        class="dr-metric"
        :class="{ 'is-warning': metric.warning }"
        :data-testid="`metric-${metric.id}`"
      >
        <span class="dr-metric__label">{{ metric.label }}</span>
        <strong class="dr-metric__value">{{ metric.value }}</strong>
        <span
          v-if="metric.breakdown"
          class="dr-metric__breakdown"
          :data-testid="`metric-${metric.id}-breakdown`"
        >
          组件 {{ metric.breakdown.components }} · 场景 {{ metric.breakdown.scenarios }}
        </span>
      </div>
    </div>

    <div class="dr-overview__grid">
      <section class="dr-panel">
        <header class="dr-panel__head">
          <div>
            <h3 class="dr-panel__title">内容与流程待补</h3>
            <p class="dr-panel__meta">
              缺少预览、规范字段、流程说明或关联组件的条目，按缺项数量排序
            </p>
          </div>
          <span class="dr-pill" :class="{ 'dr-pill--warning': contentTodo.length }">
            {{ contentTodo.length }} 项
          </span>
        </header>
        <p v-if="!contentTodo.length" class="dr-empty dr-empty--success">
          所有条目都已填写预览与说明字段。
        </p>
        <ul v-else class="dr-entry-list">
          <li v-for="item in contentTodo" :key="`${item.kind}-${item.id}`">
            <button
              type="button"
              class="dr-entry dr-entry--compact"
              :data-testid="`overview-${item.kind}-${item.id}`"
              @click="openItem(item)"
            >
              <span class="dr-entry__main">
                <span class="dr-entry__title">{{ item.title }}</span>
                <span class="dr-entry__meta">
                  {{ item.kind === 'component' ? '组件' : '场景' }} · {{ item.id }}
                </span>
              </span>
              <GapList :gaps="contentGaps(item)" />
            </button>
          </li>
        </ul>
      </section>

      <section class="dr-panel">
        <header class="dr-panel__head">
          <div>
            <h3 class="dr-panel__title">未登记落地位置</h3>
            <p class="dr-panel__meta">
              没有在 catalog 中填写 <code>implementation.paths</code> 的条目
            </p>
          </div>
          <span class="dr-pill" :class="{ 'dr-pill--warning': implementationTodo.length }">
            {{ implementationTodo.length }} 项
          </span>
        </header>
        <p v-if="!implementationTodo.length" class="dr-empty dr-empty--success">
          所有条目都登记了落地位置。
        </p>
        <ul v-else class="dr-entry-list">
          <li v-for="item in implementationTodo" :key="`${item.kind}-${item.id}`">
            <button
              type="button"
              class="dr-entry dr-entry--compact"
              :data-testid="`overview-impl-${item.kind}-${item.id}`"
              @click="openItem(item)"
            >
              <span class="dr-entry__main">
                <span class="dr-entry__title">{{ item.title }}</span>
                <span class="dr-entry__meta">
                  {{ item.kind === 'component' ? '组件' : '场景' }} · {{ item.id }}
                </span>
              </span>
              <GapList :gaps="implementationGaps(item)" />
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
