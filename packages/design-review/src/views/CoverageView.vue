<script setup lang="ts">
import { computed } from 'vue'

import StatusBadges from '../components/StatusBadges.vue'
import { isApproved, isImplemented } from '../model'
import type {
  ComponentReviewEntry,
  ReviewModel,
  ReviewState,
  ScenarioReviewEntry,
} from '../types'

interface CoverageItem {
  kind: 'component' | 'scenario'
  id: string
  title: string
  status: ReviewState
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

function toItem(
  kind: 'component' | 'scenario',
  entry: ComponentReviewEntry | ScenarioReviewEntry,
): CoverageItem {
  return {
    kind,
    id: entry.id,
    title: 'name' in entry ? entry.name : entry.title,
    status: entry.status,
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

const allItems = computed<CoverageItem[]>(() => [
  ...props.model.catalog.components.map((component) => toItem('component', component)),
  ...props.model.catalog.scenarios.map((scenario) => toItem('scenario', scenario)),
])

const sections = computed<CoverageSection[]>(() => [
  {
    id: 'unapproved',
    title: '设计未通过',
    hint: '组件与场景中设计状态不是“已通过”的项目',
    items: allItems.value.filter((item) => !isApproved(item.status)),
  },
  {
    id: 'unused-components',
    title: '未被场景使用的组件',
    hint: '没有任何场景在 componentIds 中引用这些组件',
    items: allItems.value.filter(
      (item) =>
        item.kind === 'component' &&
        (props.model.scenariosByComponent.get(item.id)?.length ?? 0) === 0,
    ),
  },
  {
    id: 'scenarios-without-components',
    title: '未关联组件的场景',
    hint: '场景没有引用任何可用组件，或引用的组件不存在',
    items: props.model.catalog.scenarios
      .filter((scenario) => resolvedComponentCount(scenario) === 0)
      .map((scenario) => toItem('scenario', scenario)),
  },
  {
    id: 'implemented-not-approved',
    title: '已实现但设计未通过',
    hint: '实现进度超前于设计评审，需要补评审或回退',
    items: allItems.value.filter(
      (item) => isImplemented(item.status) && !isApproved(item.status),
    ),
  },
  {
    id: 'drifted',
    title: '一致性漂移',
    hint: '一致性为“漂移”的全部条目，不论实现进度',
    items: allItems.value.filter((item) => item.status.consistency === 'drifted'),
  },
  {
    id: 'implemented-unverified',
    title: '已实现但一致性未验证',
    hint: '实现/验证状态已推进，但一致性仍为未验证',
    items: allItems.value.filter(
      (item) => isImplemented(item.status) && item.status.consistency === 'unverified',
    ),
  },
  {
    id: 'approved-unimplemented',
    title: '已通过但尚未实现',
    hint: '设计评审已通过，实施状态仍在未开始 / 实现中',
    items: allItems.value.filter((item) => isApproved(item.status) && !isImplemented(item.status)),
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
        从目录中推导出的覆盖空白与状态不一致；不修改任何项目文件。
      </p>
    </header>

    <section class="dr-panel">
      <header class="dr-panel__head">
        <div>
          <h3 class="dr-panel__title">目录校验</h3>
          <p class="dr-panel__meta">检查 ID 重复、预览 ID 重复与场景引用</p>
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
            <StatusBadges :status="item.status" />
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>
