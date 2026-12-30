<script setup lang="ts">
import { computed } from 'vue'

import GapList from '../components/GapList.vue'
import {
  getComponentGaps,
  getScenarioGaps,
  isComponentDocGap,
  isScenarioFlowGap,
} from '../model'
import type {
  ComponentReviewEntry,
  ReviewGap,
  ReviewModel,
  ScenarioReviewEntry,
} from '../types'

interface CoverageItem {
  kind: 'component' | 'scenario'
  id: string
  title: string
  gaps: ReviewGap[]
}

interface CoverageSection {
  id: string
  title: string
  hint: string
  items: CoverageItem[]
}

const props = defineProps<{
  model: ReviewModel
}>()

const emit = defineEmits<{
  (event: 'open-component', id: string): void
  (event: 'open-scenario', id: string): void
}>()

function componentItem(component: ComponentReviewEntry): CoverageItem {
  return {
    kind: 'component',
    id: component.id,
    title: component.name,
    gaps: getComponentGaps(component),
  }
}

function scenarioItem(scenario: ScenarioReviewEntry): CoverageItem {
  return {
    kind: 'scenario',
    id: scenario.id,
    title: scenario.title,
    gaps: getScenarioGaps(scenario),
  }
}

function resolvedComponentCount(scenario: ScenarioReviewEntry): number {
  return [...new Set(scenario.componentIds ?? [])].filter((id) =>
    props.model.componentById.has(id),
  ).length
}

function countKind(section: CoverageSection, kind: 'component' | 'scenario'): number {
  return section.items.filter((item) => item.kind === kind).length
}

const componentItems = computed<CoverageItem[]>(() =>
  props.model.catalog.components.map(componentItem),
)
const scenarioItems = computed<CoverageItem[]>(() =>
  props.model.catalog.scenarios.map(scenarioItem),
)
const allItems = computed<CoverageItem[]>(() => [
  ...componentItems.value,
  ...scenarioItems.value,
])

const sections = computed<CoverageSection[]>(() => [
  {
    id: 'missing-previews',
    title: '缺少预览',
    hint: '没有提供预览组件的组件或场景',
    items: allItems.value.filter((item) =>
      item.gaps.some((gap) => gap.code === 'missing-previews'),
    ),
  },
  {
    id: 'component-gaps',
    title: '组件规范待补',
    hint: '缺少结构、变体、状态、规格、交互、适配、边界、内容规范或使用边界',
    items: componentItems.value.filter((item) => item.gaps.some(isComponentDocGap)),
  },
  {
    id: 'scenario-gaps',
    title: '场景流程待补',
    hint: '缺少入口、主流程、关键分支或退出路径',
    items: scenarioItems.value.filter((item) => item.gaps.some(isScenarioFlowGap)),
  },
  {
    id: 'missing-implementation',
    title: '未登记落地位置',
    hint: '没有在 catalog 中填写 implementation.paths 的组件或场景',
    items: allItems.value.filter((item) =>
      item.gaps.some((gap) => gap.code === 'missing-implementation'),
    ),
  },
  {
    id: 'unused-components',
    title: '未被场景使用的组件',
    hint: '没有任何场景在 componentIds 中引用这些组件',
    items: componentItems.value.filter(
      (item) => (props.model.scenariosByComponent.get(item.id)?.length ?? 0) === 0,
    ),
  },
  {
    id: 'scenarios-without-components',
    title: '未关联组件的场景',
    hint: '场景没有引用任何可用组件，或引用的组件不存在',
    items: props.model.catalog.scenarios
      .filter((scenario) => resolvedComponentCount(scenario) === 0)
      .map(scenarioItem),
  },
])

function openItem(item: CoverageItem): void {
  if (item.kind === 'component') {
    emit('open-component', item.id)
  } else {
    emit('open-scenario', item.id)
  }
}
</script>

<template>
  <div class="dr-view">
    <header class="dr-view__head">
      <p class="dr-kicker">COVERAGE</p>
      <h2 class="dr-view__title">覆盖与实现</h2>
      <p class="dr-view__lead">
        从 catalog 结构自动推导的缺项与覆盖。“字段完整”只表示条目该写的字段都已填写，不代表设计已通过或实现已验证；结论由你给出后，再由人或 AI 修改代码与目录。
      </p>
    </header>

    <section class="dr-panel">
      <header class="dr-panel__head">
        <div>
          <h3 class="dr-panel__title">目录校验</h3>
          <p class="dr-panel__meta">检查 ID 重复、预览 ID 重复、页面保留 ID 与场景组件引用</p>
        </div>
        <span class="dr-pill">{{ props.model.issues.length }} 个问题</span>
      </header>
      <p v-if="!props.model.issues.length" class="dr-empty dr-empty--success">目录校验通过。</p>
      <ul v-else class="dr-issue-list">
        <li v-for="(issue, index) in props.model.issues" :key="`${issue.code}-${issue.entryId ?? ''}-${index}`">
          <span class="dr-issue__severity" :data-severity="issue.severity">
            {{ issue.severity === 'error' ? '错误' : '提醒' }}
          </span>
          <span>{{ issue.message }}</span>
        </li>
      </ul>
    </section>

    <section
      v-for="section in sections"
      :key="section.id"
      class="dr-panel"
      :data-testid="`coverage-${section.id}`"
    >
      <header class="dr-panel__head">
        <div>
          <h3 class="dr-panel__title">{{ section.title }}</h3>
          <p class="dr-panel__meta">{{ section.hint }}</p>
        </div>
        <div class="dr-counts">
          <span class="dr-pill">{{ section.items.length }} 项</span>
          <span
            class="dr-counts__breakdown"
            :data-testid="`coverage-${section.id}-breakdown`"
          >
            组件 {{ countKind(section, 'component') }} · 场景 {{ countKind(section, 'scenario') }}
          </span>
        </div>
      </header>
      <p v-if="!section.items.length" class="dr-empty dr-empty--success">没有这一类项目。</p>
      <ul v-else class="dr-entry-list">
        <li v-for="item in section.items" :key="`${item.kind}-${item.id}`">
          <button
            type="button"
            class="dr-entry dr-entry--compact"
            :data-testid="`coverage-${section.id}-${item.kind}-${item.id}`"
            @click="openItem(item)"
          >
            <span class="dr-entry__main">
              <span class="dr-entry__title">{{ item.title }}</span>
              <span class="dr-entry__meta">
                {{ item.kind === 'component' ? '组件' : '场景' }} · {{ item.id }}
              </span>
            </span>
            <GapList :gaps="item.gaps" />
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>
