<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'

import { DEFAULT_VIEWPORTS } from '../constants'
import { DESIGN_REVIEW_CONTEXT } from '../context'
import { buildReviewModel } from '../model'
import { rawComponent } from '../raw'
import type {
  DesignReviewAppProps,
  ReviewCoreView,
  ReviewThemeOption,
  ReviewViewport,
} from '../types'
import ComponentsView from '../views/ComponentsView.vue'
import CoverageView from '../views/CoverageView.vue'
import OverviewView from '../views/OverviewView.vue'
import ScenariosView from '../views/ScenariosView.vue'

const props = defineProps<DesignReviewAppProps>()

const model = computed(() => buildReviewModel(props.catalog))
const themes = computed<ReviewThemeOption[]>(() => props.adapters?.themes ?? [])
const viewportOptions = computed<ReviewViewport[]>(() =>
  props.adapters?.viewports?.length ? props.adapters.viewports : [...DEFAULT_VIEWPORTS],
)

function initialThemeId(): string | null {
  const preferred = props.adapters?.defaultTheme
  return themes.value.find((theme) => theme.id === preferred)?.id ?? themes.value[0]?.id ?? null
}

function initialViewportId(): string {
  const preferred = props.adapters?.defaultViewport
  return (
    viewportOptions.value.find((viewport) => viewport.id === preferred)?.id ??
    viewportOptions.value[0].id
  )
}

const themeId = ref<string | null>(initialThemeId())
const viewportId = ref<string>(initialViewportId())
const reducedMotion = ref(Boolean(props.adapters?.initialReducedMotion))

const currentTheme = computed(
  () => themes.value.find((theme) => theme.id === themeId.value) ?? null,
)
const currentViewport = computed<ReviewViewport>(
  () =>
    viewportOptions.value.find((viewport) => viewport.id === viewportId.value) ??
    viewportOptions.value[0],
)
const colorScheme = computed(() => currentTheme.value?.mode ?? 'light')

watch(
  currentTheme,
  (theme) => {
    if (theme) {
      props.adapters?.onThemeChange?.(theme)
    }
  },
  { immediate: true },
)
watch(
  currentViewport,
  (viewport) => {
    props.adapters?.onViewportChange?.(viewport)
  },
  { immediate: true },
)
watch(
  reducedMotion,
  (reduced) => {
    props.adapters?.onReducedMotionChange?.(reduced)
  },
  { immediate: true },
)

const activePage = ref<string>('overview')
const selectedComponentId = ref<string | null>(null)
const selectedScenarioId = ref<string | null>(null)

const customPages = computed(() => props.catalog.pages ?? [])
const activeCustomPage = computed(() => {
  if (!activePage.value.startsWith('page:')) {
    return null
  }
  const id = activePage.value.slice('page:'.length)
  return customPages.value.find((page) => page.id === id) ?? null
})
const activeCustomPageComponent = computed(() =>
  activeCustomPage.value ? rawComponent(activeCustomPage.value.component) : null,
)

const navItems = computed(() => [
  { key: 'overview', label: '总览', testid: 'nav-overview' },
  ...customPages.value.map((page) => ({
    key: `page:${page.id}`,
    label: page.title,
    testid: `nav-page-${page.id}`,
  })),
  { key: 'scenarios', label: '应用场景', testid: 'nav-scenarios' },
  { key: 'components', label: '组件设计', testid: 'nav-components' },
  { key: 'coverage', label: '覆盖与实现', testid: 'nav-coverage' },
])

function selectNav(key: string): void {
  activePage.value = key
  selectedComponentId.value = null
  selectedScenarioId.value = null
}

function openComponent(id: string): void {
  activePage.value = 'components'
  selectedScenarioId.value = null
  selectedComponentId.value = id
}

function openScenario(id: string): void {
  activePage.value = 'scenarios'
  selectedComponentId.value = null
  selectedScenarioId.value = id
}

function openView(view: ReviewCoreView): void {
  activePage.value = view
  selectedComponentId.value = null
  selectedScenarioId.value = null
}

function backToComponents(): void {
  selectedComponentId.value = null
}

function backToScenarios(): void {
  selectedScenarioId.value = null
}

provide(DESIGN_REVIEW_CONTEXT, {
  theme: currentTheme,
  themes,
  viewport: currentViewport,
  viewports: viewportOptions,
  reducedMotion,
  openComponent,
  openScenario,
  openView,
})
</script>

<template>
  <div class="dr-app" :data-review-color-scheme="colorScheme">
    <header class="dr-topbar">
      <div class="dr-brand">
        <p class="dr-brand__eyebrow">DESIGN REVIEW</p>
        <h1 class="dr-brand__name">{{ props.catalog.project.name }}</h1>
        <p v-if="props.catalog.project.description" class="dr-brand__description">
          {{ props.catalog.project.description }}
        </p>
      </div>
      <div class="dr-toolbar" role="group" aria-label="预览控制">
        <label v-if="themes.length" class="dr-field dr-field--inline">
          <span>主题</span>
          <select v-model="themeId" data-testid="theme-select" aria-label="预览主题">
            <option v-for="theme in themes" :key="theme.id" :value="theme.id">
              {{ theme.label }}
            </option>
          </select>
        </label>
        <label class="dr-field dr-field--inline">
          <span>视口</span>
          <select v-model="viewportId" data-testid="viewport-select" aria-label="预览视口">
            <option v-for="viewport in viewportOptions" :key="viewport.id" :value="viewport.id">
              {{ viewport.label }}
            </option>
          </select>
        </label>
        <label class="dr-check">
          <input v-model="reducedMotion" type="checkbox" data-testid="motion-toggle" />
          <span>减少动态效果</span>
        </label>
      </div>
    </header>

    <div class="dr-body">
      <nav class="dr-sidebar" aria-label="审查台导航">
        <div class="dr-nav">
          <button
            v-for="item in navItems"
            :key="item.key"
            type="button"
            class="dr-nav__item"
            :class="{ 'is-active': activePage === item.key }"
            :aria-current="activePage === item.key ? 'page' : undefined"
            :data-testid="item.testid"
            @click="selectNav(item.key)"
          >
            {{ item.label }}
          </button>
        </div>
        <div class="dr-sidebar__meta">
          <span>{{ model.summary.components.total }} 个组件</span>
          <span>{{ model.summary.scenarios.total }} 个场景</span>
          <span v-if="props.catalog.project.version">v{{ props.catalog.project.version }}</span>
        </div>
      </nav>

      <main class="dr-main">
        <OverviewView
          v-if="activePage === 'overview'"
          :model="model"
          @open-component="openComponent"
          @open-scenario="openScenario"
          @open-coverage="openView('coverage')"
        />
        <ScenariosView
          v-else-if="activePage === 'scenarios'"
          :model="model"
          :selected-id="selectedScenarioId"
          @open="openScenario"
          @back="backToScenarios"
          @open-component="openComponent"
        />
        <ComponentsView
          v-else-if="activePage === 'components'"
          :model="model"
          :selected-id="selectedComponentId"
          @open="openComponent"
          @back="backToComponents"
          @open-scenario="openScenario"
        />
        <CoverageView
          v-else-if="activePage === 'coverage'"
          :model="model"
          @open-component="openComponent"
          @open-scenario="openScenario"
        />
        <component
          :is="activeCustomPageComponent"
          v-else-if="activeCustomPageComponent"
          :key="activeCustomPage?.id"
        />
        <p v-else class="dr-empty">没有找到这个页面。</p>
      </main>
    </div>
  </div>
</template>
