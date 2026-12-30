<script setup lang="ts">
import { computed, ref } from 'vue'

import PreviewStage from '../components/PreviewStage.vue'
import StatusBadges from '../components/StatusBadges.vue'
import {
  CONSISTENCY_STATUSES,
  IMPLEMENTATION_STATUSES,
  consistencyStatusLabels,
  designFilterLabels,
  designStatusLabels,
  implementationStatusLabels,
} from '../labels'
import { filterComponents } from '../model'
import type {
  ComponentReviewEntry,
  ConsistencyStatus,
  DesignStatusFilter,
  ImplementationStatus,
  ReviewListDensity,
  ReviewModel,
} from '../types'

interface InfoSection {
  title: string
  items: string[]
}

const props = defineProps<{
  model: ReviewModel
  selectedId?: string | null
  density?: ReviewListDensity
}>()

const emit = defineEmits<{
  (event: 'open', id: string): void
  (event: 'back'): void
  (event: 'open-scenario', id: string): void
}>()

const search = ref('')
const design = ref<DesignStatusFilter>('all')
const implementation = ref<ImplementationStatus | 'all'>('all')
const consistency = ref<ConsistencyStatus | 'all'>('all')
const category = ref('all')

const designOptions = Object.entries(designFilterLabels) as Array<[DesignStatusFilter, string]>
const implementationOptions: Array<'all' | ImplementationStatus> = [
  'all',
  ...IMPLEMENTATION_STATUSES,
]
const consistencyOptions: Array<'all' | ConsistencyStatus> = ['all', ...CONSISTENCY_STATUSES]

const categories = computed(() =>
  [
    ...new Set(
      props.model.catalog.components
        .map((component) => component.category)
        .filter((value): value is string => Boolean(value)),
    ),
  ].sort(),
)

const filtered = computed(() =>
  filterComponents(props.model.catalog.components, {
    search: search.value,
    design: design.value,
    implementation: implementation.value === 'all' ? undefined : implementation.value,
    consistency: consistency.value === 'all' ? undefined : consistency.value,
    category: category.value === 'all' ? undefined : category.value,
  }),
)

const selected = computed<ComponentReviewEntry | null>(() =>
  props.selectedId ? (props.model.componentById.get(props.selectedId) ?? null) : null,
)

const missingSelected = computed(() => Boolean(props.selectedId) && !selected.value)

const infoSections = computed<InfoSection[]>(() => {
  const component = selected.value
  if (!component) {
    return []
  }
  return [
    { title: '结构与解剖', items: component.anatomy ?? [] },
    { title: '视觉规格', items: component.specs ?? [] },
    { title: '交互', items: component.interactions ?? [] },
    { title: '适配', items: component.adaptations ?? [] },
    { title: '边界情况', items: component.edgeCases ?? [] },
    { title: '内容规范', items: component.contentGuidelines ?? [] },
  ].filter((section) => section.items.length > 0)
})

const usageScenarios = computed(() => {
  if (!selected.value) {
    return []
  }
  return props.model.scenariosByComponent.get(selected.value.id) ?? []
})

function scenarioCount(component: ComponentReviewEntry): number {
  return props.model.scenariosByComponent.get(component.id)?.length ?? 0
}

function previewsCount(component: ComponentReviewEntry): number {
  return component.previews?.length ?? 0
}

function categorySuffix(component: ComponentReviewEntry): string {
  return component.category ? ` · ${component.category}` : ''
}
</script>

<template>
  <div class="dr-view">
    <template v-if="selected">
      <button
        type="button"
        class="dr-back"
        data-testid="back-to-components"
        @click="emit('back')"
      >
        ← 组件列表
      </button>
      <header class="dr-detail-head">
        <div>
          <p class="dr-kicker">COMPONENT</p>
          <h2 class="dr-view__title">{{ selected.name }}</h2>
          <p class="dr-detail-head__meta">
            <code>{{ selected.id }}</code>
            <span v-if="selected.category">{{ categorySuffix(selected) }}</span>
            <span>{{ previewsCount(selected) }} 个预览</span>
          </p>
        </div>
        <StatusBadges :status="selected.status" />
      </header>
      <p v-if="selected.summary" class="dr-view__lead">{{ selected.summary }}</p>

      <section class="dr-panel">
        <header class="dr-panel__head">
          <div>
            <h3 class="dr-panel__title">组件预览</h3>
            <p class="dr-panel__meta">预览使用项目提供的真实组件；主题、视口与减少动效由顶部工具栏控制。</p>
          </div>
        </header>
        <div v-if="selected.previews?.length" class="dr-preview-stack">
          <PreviewStage
            v-for="preview in selected.previews"
            :key="preview.id"
            :component="preview.component"
            :title="preview.title"
            :description="preview.description"
          />
        </div>
        <p v-else class="dr-empty">该组件尚未提供预览组件。</p>
      </section>

      <div class="dr-detail-grid">
        <div class="dr-detail-column">
          <section v-if="selected.variants?.length || selected.states?.length" class="dr-panel">
            <h3 class="dr-panel__title">变体与状态</h3>
            <div v-if="selected.variants?.length" class="dr-field-group">
              <h4 class="dr-section-title">变体</h4>
              <div class="dr-chips">
                <span v-for="variant in selected.variants" :key="variant" class="dr-chip">
                  {{ variant }}
                </span>
              </div>
            </div>
            <div v-if="selected.states?.length" class="dr-field-group">
              <h4 class="dr-section-title">状态</h4>
              <div class="dr-chips">
                <span v-for="state in selected.states" :key="state" class="dr-chip">
                  {{ state }}
                </span>
              </div>
            </div>
          </section>

          <section v-for="section in infoSections" :key="section.title" class="dr-panel">
            <h3 class="dr-panel__title">{{ section.title }}</h3>
            <ul class="dr-bullets">
              <li v-for="item in section.items" :key="item">{{ item }}</li>
            </ul>
          </section>

          <section v-if="selected.usage?.use?.length || selected.usage?.avoid?.length" class="dr-panel">
            <h3 class="dr-panel__title">使用边界</h3>
            <div v-if="selected.usage?.use?.length" class="dr-field-group">
              <h4 class="dr-section-title">应该使用</h4>
              <ul class="dr-bullets">
                <li v-for="item in selected.usage.use" :key="item">{{ item }}</li>
              </ul>
            </div>
            <div v-if="selected.usage?.avoid?.length" class="dr-field-group">
              <h4 class="dr-section-title">避免使用</h4>
              <ul class="dr-bullets dr-bullets--warning">
                <li v-for="item in selected.usage.avoid" :key="item">{{ item }}</li>
              </ul>
            </div>
          </section>
        </div>

        <div class="dr-detail-column">
          <section class="dr-panel">
            <h3 class="dr-panel__title">落地位置</h3>
            <template v-if="selected.implementation?.paths?.length">
              <ul class="dr-code-list">
                <li v-for="path in selected.implementation.paths" :key="path">
                  <code>{{ path }}</code>
                </li>
              </ul>
            </template>
            <p v-if="selected.implementation?.notes" class="dr-paragraph">
              {{ selected.implementation.notes }}
            </p>
            <p
              v-if="!selected.implementation?.paths?.length && !selected.implementation?.notes"
              class="dr-empty"
            >
              尚未登记实现位置。
            </p>
          </section>

          <section class="dr-panel">
            <h3 class="dr-panel__title">使用该组件的场景</h3>
            <div v-if="usageScenarios.length" class="dr-chips">
              <button
                v-for="scenario in usageScenarios"
                :key="scenario.id"
                type="button"
                class="dr-chip dr-chip--button"
                :data-testid="`component-scenario-${scenario.id}`"
                @click="emit('open-scenario', scenario.id)"
              >
                {{ scenario.title }}
                <span class="dr-chip__meta">{{ designStatusLabels[scenario.status.design] }}</span>
              </button>
            </div>
            <p v-else class="dr-empty">尚未有场景登记使用该组件。</p>
          </section>
        </div>
      </div>
    </template>

    <template v-else-if="missingSelected">
      <button type="button" class="dr-back" @click="emit('back')">← 组件列表</button>
      <p class="dr-empty">没有找到这个组件。</p>
    </template>

    <template v-else>
      <header class="dr-view__head">
        <p class="dr-kicker">COMPONENTS</p>
        <h2 class="dr-view__title">组件设计</h2>
        <p class="dr-view__lead">审查组件结构、变体、状态、使用边界与真实落地位置。</p>
      </header>

      <div class="dr-filterbar">
        <label class="dr-field dr-field--grow">
          <span>搜索</span>
          <input
            v-model="search"
            type="search"
            placeholder="名称、ID、分类、摘要"
            data-testid="components-search"
          />
        </label>
        <label class="dr-field">
          <span>设计状态</span>
          <select v-model="design" data-testid="components-design">
            <option v-for="[value, label] in designOptions" :key="value" :value="value">
              {{ label }}
            </option>
          </select>
        </label>
        <label class="dr-field">
          <span>实现状态</span>
          <select v-model="implementation" data-testid="components-implementation">
            <option v-for="value in implementationOptions" :key="value" :value="value">
              {{ value === 'all' ? '全部实现状态' : implementationStatusLabels[value] }}
            </option>
          </select>
        </label>
        <label class="dr-field">
          <span>一致性</span>
          <select v-model="consistency" data-testid="components-consistency">
            <option v-for="value in consistencyOptions" :key="value" :value="value">
              {{ value === 'all' ? '全部一致性' : consistencyStatusLabels[value] }}
            </option>
          </select>
        </label>
        <label v-if="categories.length" class="dr-field">
          <span>分类</span>
          <select v-model="category" data-testid="components-category">
            <option value="all">全部分类</option>
            <option v-for="value in categories" :key="value" :value="value">{{ value }}</option>
          </select>
        </label>
      </div>

      <div class="dr-result-bar">
        <span>显示 {{ filtered.length }} / {{ props.model.catalog.components.length }} 个组件</span>
        <span
          v-if="
            design !== 'unapproved' &&
            props.model.catalog.components.some((item) => item.status.design !== 'approved')
          "
          class="dr-result-bar__hint"
        >
          提示：设计状态选择“未通过”可只看未通过组件。
        </span>
      </div>

      <ul
        v-if="filtered.length"
        class="dr-entry-list"
        :class="{ 'dr-entry-list--compact': props.density === 'compact' }"
      >
        <li v-for="component in filtered" :key="component.id">
          <button
            type="button"
            class="dr-entry"
            :data-testid="`component-item-${component.id}`"
            @click="emit('open', component.id)"
          >
            <span class="dr-entry__main">
              <span class="dr-entry__title">{{ component.name }}</span>
              <span class="dr-entry__meta">
                <code>{{ component.id }}</code>
                <span v-if="component.category"> · {{ component.category }}</span>
                <span> · {{ scenarioCount(component) }} 个场景</span>
                <span> · {{ previewsCount(component) }} 个预览</span>
              </span>
              <span v-if="component.summary" class="dr-entry__summary">{{ component.summary }}</span>
            </span>
            <StatusBadges :status="component.status" />
          </button>
        </li>
      </ul>
      <p v-else class="dr-empty">没有符合筛选条件的组件。</p>
    </template>
  </div>
</template>
