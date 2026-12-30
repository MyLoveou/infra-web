<script setup lang="ts">
import { computed } from 'vue'

import StatusBadges from '../components/StatusBadges.vue'
import { isImplemented } from '../model'
import type { DesignStatus, ReviewCounts, ReviewModel, ReviewState } from '../types'

interface OverviewItem {
  kind: 'component' | 'scenario'
  id: string
  title: string
  status: ReviewState
}

interface OverviewMetric {
  id: 'scenarios' | 'components' | 'pending' | 'approved' | 'implemented' | 'drifted'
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

const designPriority: Record<DesignStatus, number> = {
  'in-review': 0,
  'changes-requested': 1,
  draft: 2,
  'not-designed': 3,
  approved: 4,
}

const allItems = computed<OverviewItem[]>(() => [
  ...props.model.catalog.components.map((component) => ({
    kind: 'component' as const,
    id: component.id,
    title: component.name,
    status: component.status,
  })),
  ...props.model.catalog.scenarios.map((scenario) => ({
    kind: 'scenario' as const,
    id: scenario.id,
    title: scenario.title,
    status: scenario.status,
  })),
])

const designTodo = computed(() =>
  allItems.value
    .filter((item) => item.status.design !== 'approved')
    .sort((left, right) => designPriority[left.status.design] - designPriority[right.status.design]),
)

const implementationTodo = computed(() =>
  allItems.value.filter(
    (item) => isImplemented(item.status) && item.status.consistency !== 'consistent',
  ),
)

function countPending(counts: ReviewCounts): number {
  return counts.design['in-review'] + counts.design['changes-requested']
}

function countImplemented(counts: ReviewCounts): number {
  return counts.implementation.implemented + counts.implementation.verified
}

const metrics = computed<OverviewMetric[]>(() => {
  const components = props.model.summary.components
  const scenarios = props.model.summary.scenarios
  return [
    { id: 'scenarios', label: '应用场景', value: scenarios.total },
    { id: 'components', label: '组件', value: components.total },
    {
      id: 'pending',
      label: '待评审',
      value: props.model.summary.pendingReview,
      breakdown: {
        components: countPending(components),
        scenarios: countPending(scenarios),
      },
    },
    {
      id: 'approved',
      label: '已通过',
      value: props.model.summary.approved,
      breakdown: {
        components: components.design.approved,
        scenarios: scenarios.design.approved,
      },
    },
    {
      id: 'implemented',
      label: '已实现',
      value: props.model.summary.implemented,
      breakdown: {
        components: countImplemented(components),
        scenarios: countImplemented(scenarios),
      },
    },
    {
      id: 'drifted',
      label: '不一致',
      value: props.model.summary.drifted,
      warning: props.model.summary.drifted > 0,
      breakdown: {
        components: components.consistency.drifted,
        scenarios: scenarios.consistency.drifted,
      },
    },
  ]
})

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
      <p class="dr-view__lead">只读汇总当前的目录状态；状态与内容由业务项目的 catalog 提供。</p>
    </header>

    <div v-if="props.model.issues.length" class="dr-alert">
      <div>
        <strong>目录存在 {{ props.model.issues.length }} 个问题</strong>
        <p>引用缺失、ID 重复等问题会影响覆盖统计，请在目录源里修正。</p>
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

    <div class="dr-metrics" aria-label="审查进度指标">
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
            <h3 class="dr-panel__title">设计与评审</h3>
            <p class="dr-panel__meta">设计状态尚未通过的项目，按评审优先级排序</p>
          </div>
          <span class="dr-pill">{{ designTodo.length }} 项</span>
        </header>
        <p v-if="!designTodo.length" class="dr-empty">全部组件与场景均已通过设计评审。</p>
        <ul v-else class="dr-entry-list">
          <li v-for="item in designTodo" :key="`${item.kind}-${item.id}`">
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
              <StatusBadges :status="item.status" />
            </button>
          </li>
        </ul>
      </section>

      <section class="dr-panel">
        <header class="dr-panel__head">
          <div>
            <h3 class="dr-panel__title">实现待确认</h3>
            <p class="dr-panel__meta">已实现或已验证，但一致性尚未通过</p>
          </div>
          <span class="dr-pill">{{ implementationTodo.length }} 项</span>
        </header>
        <p v-if="!implementationTodo.length" class="dr-empty">没有待确认的实现一致性项目。</p>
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
              <StatusBadges :status="item.status" />
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
