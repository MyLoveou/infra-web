<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import PreviewStage from '../components/PreviewStage.vue'
import StatusBadges from '../components/StatusBadges.vue'
import {
  CONSISTENCY_STATUSES,
  IMPLEMENTATION_STATUSES,
  consistencyStatusLabels,
  designFilterLabels,
  fidelityLabels,
  implementationStatusLabels,
} from '../labels'
import { filterScenarios } from '../model'
import type {
  ComponentReviewEntry,
  ConsistencyStatus,
  DesignStatusFilter,
  ImplementationStatus,
  ReviewListDensity,
  ReviewModel,
  ReviewPreview,
  ScenarioReviewEntry,
} from '../types'

const props = defineProps<{
  model: ReviewModel
  selectedId?: string | null
  density?: ReviewListDensity
}>()

const emit = defineEmits<{
  (event: 'open', id: string): void
  (event: 'back'): void
  (event: 'open-component', id: string): void
}>()

const search = ref('')
const design = ref<DesignStatusFilter>('all')
const implementation = ref<ImplementationStatus | 'all'>('all')
const consistency = ref<ConsistencyStatus | 'all'>('all')

const designOptions = Object.entries(designFilterLabels) as Array<[DesignStatusFilter, string]>
const implementationOptions: Array<'all' | ImplementationStatus> = [
  'all',
  ...IMPLEMENTATION_STATUSES,
]
const consistencyOptions: Array<'all' | ConsistencyStatus> = ['all', ...CONSISTENCY_STATUSES]

const filtered = computed(() =>
  filterScenarios(props.model.catalog.scenarios, {
    search: search.value,
    design: design.value,
    implementation: implementation.value === 'all' ? undefined : implementation.value,
    consistency: consistency.value === 'all' ? undefined : consistency.value,
  }),
)

const selected = computed<ScenarioReviewEntry | null>(() =>
  props.selectedId ? (props.model.scenarioById.get(props.selectedId) ?? null) : null,
)

const missingSelected = computed(() => Boolean(props.selectedId) && !selected.value)

const previews = computed<ReviewPreview[]>(() => selected.value?.previews ?? [])
const activePreviewId = ref<string | null>(null)
const showAllPreviews = ref(false)
const activePreview = computed<ReviewPreview | null>(
  () => previews.value.find((preview) => preview.id === activePreviewId.value) ?? previews.value[0] ?? null,
)

function selectPreview(id: string): void {
  activePreviewId.value = id
  showAllPreviews.value = false
}

function resetPreviewSelection(): void {
  showAllPreviews.value = false
  activePreviewId.value = selected.value?.previews?.[0]?.id ?? null
}

watch(() => props.selectedId, resetPreviewSelection)

const usedComponents = computed<ComponentReviewEntry[]>(() => {
  const scenario = selected.value
  if (!scenario) {
    return []
  }
  return [...new Set(scenario.componentIds ?? [])]
    .map((id) => props.model.componentById.get(id))
    .filter((component): component is ComponentReviewEntry => Boolean(component))
})

function componentCount(scenario: ScenarioReviewEntry): number {
  return (scenario.componentIds ?? []).length
}

function stepCount(scenario: ScenarioReviewEntry): number {
  return scenario.steps?.length ?? 0
}
</script>

<template>
  <div class="dr-view">
    <template v-if="selected">
      <button
        type="button"
        class="dr-back"
        data-testid="back-to-scenarios"
        @click="emit('back')"
      >
        ← 应用场景
      </button>
      <header class="dr-detail-head">
        <div>
          <p class="dr-kicker">SCENARIO</p>
          <h2 class="dr-view__title">{{ selected.title }}</h2>
          <p class="dr-detail-head__meta">
            <code>{{ selected.id }}</code>
            <span v-if="selected.fidelity"> · {{ fidelityLabels[selected.fidelity] }}</span>
            <span> · {{ usedComponents.length }} 个组件</span>
            <span> · {{ stepCount(selected) }} 步</span>
          </p>
        </div>
        <StatusBadges :status="selected.status" />
      </header>
      <p v-if="selected.summary" class="dr-view__lead">{{ selected.summary }}</p>

      <section class="dr-panel">
        <header class="dr-panel__head">
          <div>
            <h3 class="dr-panel__title">场景流程</h3>
            <p class="dr-panel__meta">
              入口、主流程、关键分支与退出路径；先看流程，再对照下方状态预览。
            </p>
          </div>
          <span v-if="usedComponents.length" class="dr-pill">
            使用 {{ usedComponents.length }} 个组件
          </span>
        </header>
        <div class="dr-brief">
          <div v-if="selected.entry" class="dr-field-group">
            <h4 class="dr-section-title">入口</h4>
            <p class="dr-paragraph">{{ selected.entry }}</p>
          </div>

          <div v-if="selected.steps?.length" class="dr-field-group">
            <h4 class="dr-section-title">主流程</h4>
            <ol class="dr-flow-steps">
              <li v-for="(step, index) in selected.steps" :key="`${index}-${step.title}`">
                <span class="dr-flow-step__index" aria-hidden="true">{{ index + 1 }}</span>
                <span class="dr-flow-step__body">
                  <strong>{{ step.title }}</strong>
                  <span v-if="step.description">{{ step.description }}</span>
                </span>
              </li>
            </ol>
          </div>

          <div
            v-if="selected.branches?.length || selected.exitPaths?.length"
            class="dr-brief__grid"
          >
            <div v-if="selected.branches?.length" class="dr-field-group">
              <h4 class="dr-section-title">关键分支</h4>
              <ul class="dr-bullets">
                <li v-for="branch in selected.branches" :key="branch">{{ branch }}</li>
              </ul>
            </div>
            <div v-if="selected.exitPaths?.length" class="dr-field-group">
              <h4 class="dr-section-title">退出路径</h4>
              <ul class="dr-bullets">
                <li v-for="path in selected.exitPaths" :key="path">{{ path }}</li>
              </ul>
            </div>
          </div>

          <div v-if="usedComponents.length" class="dr-field-group">
            <h4 class="dr-section-title">使用的组件</h4>
            <div class="dr-chips">
              <button
                v-for="component in usedComponents"
                :key="component.id"
                type="button"
                class="dr-chip dr-chip--button"
                :data-testid="`scenario-component-${component.id}`"
                @click="emit('open-component', component.id)"
              >
                {{ component.name }}
                <span class="dr-chip__meta">{{ component.category ?? component.id }}</span>
              </button>
            </div>
          </div>

          <p
            v-if="
              !selected.entry &&
              !selected.steps?.length &&
              !selected.branches?.length &&
              !selected.exitPaths?.length &&
              !usedComponents.length
            "
            class="dr-empty"
          >
            尚未登记流程说明。
          </p>
        </div>
      </section>

      <section class="dr-panel">
        <header class="dr-panel__head">
          <div>
            <h3 class="dr-panel__title">状态预览</h3>
            <p class="dr-panel__meta">
              通过标签切换状态；需要并排核对时可展开全部。主题、视口与减少动态效果在顶部切换。
            </p>
          </div>
          <button
            v-if="previews.length > 1"
            type="button"
            class="dr-button dr-button--ghost"
            data-testid="scenario-preview-toggle"
            :aria-pressed="showAllPreviews"
            @click="showAllPreviews = !showAllPreviews"
          >
            {{ showAllPreviews ? '逐个查看' : '展开全部状态' }}
          </button>
        </header>

        <div
          v-if="previews.length > 1"
          class="dr-preview-tabs"
          role="group"
          aria-label="场景状态预览"
        >
          <button
            v-for="preview in previews"
            :key="preview.id"
            type="button"
            class="dr-preview-tab"
            :aria-pressed="!showAllPreviews && activePreview?.id === preview.id"
            :data-testid="`scenario-preview-tab-${preview.id}`"
            @click="selectPreview(preview.id)"
          >
            {{ preview.title }}
          </button>
        </div>

        <div v-if="showAllPreviews" class="dr-preview-stack">
          <PreviewStage
            v-for="preview in previews"
            :key="preview.id"
            :component="preview.component"
            :title="preview.title"
            :description="preview.description"
          />
        </div>
        <div v-else-if="activePreview" class="dr-preview-stack">
          <PreviewStage
            :key="activePreview.id"
            :component="activePreview.component"
            :title="activePreview.title"
            :description="activePreview.description"
          />
        </div>
        <p v-else class="dr-empty">该场景尚未提供预览组件。</p>
      </section>

      <section class="dr-panel">
        <h3 class="dr-panel__title">落地位置</h3>
        <template v-if="selected.implementation?.paths?.length || selected.implementation?.notes">
          <ul v-if="selected.implementation?.paths?.length" class="dr-code-list">
            <li v-for="path in selected.implementation.paths" :key="path">
              <code>{{ path }}</code>
            </li>
          </ul>
          <p v-if="selected.implementation?.notes" class="dr-paragraph">
            {{ selected.implementation.notes }}
          </p>
        </template>
        <p v-else class="dr-empty">尚未登记实现位置。</p>
      </section>
    </template>

    <template v-else-if="missingSelected">
      <button type="button" class="dr-back" @click="emit('back')">← 应用场景</button>
      <p class="dr-empty">没有找到这个场景。</p>
    </template>

    <template v-else>
      <header class="dr-view__head">
        <p class="dr-kicker">SCENARIOS</p>
        <h2 class="dr-view__title">应用场景</h2>
        <p class="dr-view__lead">按真实任务查看页面、状态、流程与所用组件；场景内容由业务项目提供。</p>
      </header>

      <div class="dr-filterbar">
        <label class="dr-field dr-field--grow">
          <span>搜索</span>
          <input
            v-model="search"
            type="search"
            placeholder="标题、ID、摘要"
            data-testid="scenarios-search"
          />
        </label>
        <label class="dr-field">
          <span>设计状态</span>
          <select v-model="design" data-testid="scenarios-design">
            <option v-for="[value, label] in designOptions" :key="value" :value="value">
              {{ label }}
            </option>
          </select>
        </label>
        <label class="dr-field">
          <span>实现状态</span>
          <select v-model="implementation" data-testid="scenarios-implementation">
            <option v-for="value in implementationOptions" :key="value" :value="value">
              {{ value === 'all' ? '全部实现状态' : implementationStatusLabels[value] }}
            </option>
          </select>
        </label>
        <label class="dr-field">
          <span>一致性</span>
          <select v-model="consistency" data-testid="scenarios-consistency">
            <option v-for="value in consistencyOptions" :key="value" :value="value">
              {{ value === 'all' ? '全部一致性' : consistencyStatusLabels[value] }}
            </option>
          </select>
        </label>
      </div>

      <div class="dr-result-bar">
        <span>显示 {{ filtered.length }} / {{ props.model.catalog.scenarios.length }} 个场景</span>
        <span
          v-if="
            design !== 'unapproved' &&
            props.model.catalog.scenarios.some((item) => item.status.design !== 'approved')
          "
          class="dr-result-bar__hint"
        >
          提示：设计状态选择“未通过”可只看未通过场景。
        </span>
      </div>

      <ul
        v-if="filtered.length"
        class="dr-entry-list"
        :class="{ 'dr-entry-list--compact': props.density === 'compact' }"
      >
        <li v-for="scenario in filtered" :key="scenario.id">
          <button
            type="button"
            class="dr-entry"
            :data-testid="`scenario-item-${scenario.id}`"
            @click="emit('open', scenario.id)"
          >
            <span class="dr-entry__main">
              <span class="dr-entry__title">{{ scenario.title }}</span>
              <span class="dr-entry__meta">
                <code>{{ scenario.id }}</code>
                <span v-if="scenario.fidelity"> · {{ fidelityLabels[scenario.fidelity] }}</span>
                <span> · {{ componentCount(scenario) }} 个组件</span>
                <span> · {{ stepCount(scenario) }} 步</span>
              </span>
              <span v-if="scenario.summary" class="dr-entry__summary">{{ scenario.summary }}</span>
            </span>
            <StatusBadges :status="scenario.status" />
          </button>
        </li>
      </ul>
      <p v-else class="dr-empty">没有符合筛选条件的场景。</p>
    </template>
  </div>
</template>
