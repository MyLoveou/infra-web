<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'

import { DEFAULT_VIEWPORTS } from '../constants'
import { DESIGN_REVIEW_CONTEXT } from '../context'
import { parseReviewLocation, serializeReviewLocation } from '../location'
import type { ReviewLocationState, ReviewRoute } from '../location'
import { buildReviewModel } from '../model'
import { rawComponent } from '../raw'
import type {
  DesignReviewAppProps,
  ReviewCoreView,
  ReviewListDensity,
  ReviewMotionMode,
  ReviewThemeOption,
  ReviewViewport,
  ReviewZoom,
} from '../types'
import ComponentsView from '../views/ComponentsView.vue'
import CoverageView from '../views/CoverageView.vue'
import OverviewView from '../views/OverviewView.vue'
import ScenariosView from '../views/ScenariosView.vue'

const props = withDefaults(defineProps<DesignReviewAppProps>(), { syncLocation: true })

const syncLocation = computed(() => props.syncLocation !== false)
const model = computed(() => buildReviewModel(props.catalog))
const themes = computed<ReviewThemeOption[]>(() => props.adapters?.themes ?? [])
const viewportOptions = computed<ReviewViewport[]>(() =>
  props.adapters?.viewports?.length ? props.adapters.viewports : [...DEFAULT_VIEWPORTS],
)

function defaultThemeId(): string | null {
  const preferred = props.adapters?.defaultTheme
  return themes.value.find((theme) => theme.id === preferred)?.id ?? themes.value[0]?.id ?? null
}

function defaultViewportId(): string {
  const preferred = props.adapters?.defaultViewport
  return (
    viewportOptions.value.find((viewport) => viewport.id === preferred)?.id ??
    viewportOptions.value[0].id
  )
}

function resolveThemeId(preferred?: string): string | null {
  if (preferred) {
    const match = themes.value.find((theme) => theme.id === preferred)
    if (match) {
      return match.id
    }
  }
  return defaultThemeId()
}

function resolveViewportId(preferred?: string): string {
  if (preferred) {
    const match = viewportOptions.value.find((viewport) => viewport.id === preferred)
    if (match) {
      return match.id
    }
  }
  return defaultViewportId()
}

function resolveMotionMode(preferred?: ReviewMotionMode): ReviewMotionMode {
  if (preferred) {
    return preferred
  }
  return props.adapters?.initialReducedMotion ? 'reduce' : 'normal'
}

function parseInitialLocation(): ReviewLocationState | null {
  if (!syncLocation.value || typeof window === 'undefined') {
    return null
  }
  return parseReviewLocation(window.location.hash)
}

interface ViewState {
  page: string
  componentId: string | null
  scenarioId: string | null
}

function viewStateFromLocation(location: ReviewLocationState | null): ViewState {
  const route = location?.route
  if (!route) {
    return { page: 'overview', componentId: null, scenarioId: null }
  }
  if (route.view === 'components') {
    return { page: 'components', componentId: route.componentId ?? null, scenarioId: null }
  }
  if (route.view === 'scenarios') {
    return { page: 'scenarios', componentId: null, scenarioId: route.scenarioId ?? null }
  }
  if (route.view === 'page') {
    return { page: `page:${route.pageId}`, componentId: null, scenarioId: null }
  }
  return { page: route.view, componentId: null, scenarioId: null }
}

const firstLocation = parseInitialLocation()
const initialView = viewStateFromLocation(firstLocation)

const themeId = ref<string | null>(resolveThemeId(firstLocation?.themeId))
const viewportId = ref<string>(resolveViewportId(firstLocation?.viewportId))
const zoom = ref<ReviewZoom>(firstLocation?.zoom ?? 'scale')
const motionMode = ref<ReviewMotionMode>(
  resolveMotionMode(firstLocation?.motionMode),
)
const listDensity = ref<ReviewListDensity>(firstLocation?.density ?? 'comfortable')

const activePage = ref<string>(initialView.page)
const selectedComponentId = ref<string | null>(initialView.componentId)
const selectedScenarioId = ref<string | null>(initialView.scenarioId)

const currentTheme = computed(
  () => themes.value.find((theme) => theme.id === themeId.value) ?? null,
)
const currentViewport = computed<ReviewViewport>(
  () =>
    viewportOptions.value.find((viewport) => viewport.id === viewportId.value) ??
    viewportOptions.value[0],
)
const colorScheme = computed(() => currentTheme.value?.mode ?? 'light')
const reducedMotion = computed(() => motionMode.value === 'reduce')
const motionScale = computed(() =>
  motionMode.value === 'reduce' ? 0.01 : motionMode.value === 'slow' ? 2 : 1,
)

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

function currentRoute(): ReviewRoute {
  if (activePage.value === 'components') {
    return selectedComponentId.value
      ? { view: 'components', componentId: selectedComponentId.value }
      : { view: 'components' }
  }
  if (activePage.value === 'scenarios') {
    return selectedScenarioId.value
      ? { view: 'scenarios', scenarioId: selectedScenarioId.value }
      : { view: 'scenarios' }
  }
  if (activePage.value === 'coverage') {
    return { view: 'coverage' }
  }
  if (activePage.value.startsWith('page:')) {
    return { view: 'page', pageId: activePage.value.slice('page:'.length) }
  }
  return { view: 'overview' }
}

function currentLocation(): ReviewLocationState {
  return {
    route: currentRoute(),
    themeId: themeId.value ?? undefined,
    viewportId: viewportId.value,
    zoom: zoom.value,
    motionMode: motionMode.value,
    density: listDensity.value,
  }
}

function writeLocation(push: boolean): void {
  if (!syncLocation.value || typeof window === 'undefined') {
    return
  }
  const next = serializeReviewLocation(currentLocation())
  if (window.location.hash === next) {
    return
  }
  if (push) {
    window.history.pushState(null, '', next)
  } else {
    window.history.replaceState(null, '', next)
  }
}

function applyLocation(location: ReviewLocationState): void {
  const next = viewStateFromLocation(location)
  activePage.value = next.page
  selectedComponentId.value = next.componentId
  selectedScenarioId.value = next.scenarioId
  themeId.value = resolveThemeId(location.themeId)
  viewportId.value = resolveViewportId(location.viewportId)
  zoom.value = location.zoom ?? 'scale'
  motionMode.value = resolveMotionMode(location.motionMode)
  listDensity.value = location.density ?? 'comfortable'
}

function readLocation(): void {
  if (!syncLocation.value || typeof window === 'undefined') {
    return
  }
  applyLocation(parseReviewLocation(window.location.hash))
}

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
watch([themeId, viewportId, zoom, motionMode, listDensity], () => {
  writeLocation(false)
})

function selectNav(key: string): void {
  activePage.value = key
  selectedComponentId.value = null
  selectedScenarioId.value = null
  writeLocation(true)
}

function openComponent(id: string): void {
  activePage.value = 'components'
  selectedScenarioId.value = null
  selectedComponentId.value = id
  writeLocation(true)
}

function openScenario(id: string): void {
  activePage.value = 'scenarios'
  selectedComponentId.value = null
  selectedScenarioId.value = id
  writeLocation(true)
}

function openView(view: ReviewCoreView): void {
  activePage.value = view
  selectedComponentId.value = null
  selectedScenarioId.value = null
  writeLocation(true)
}

function backToComponents(): void {
  selectedComponentId.value = null
  writeLocation(true)
}

function backToScenarios(): void {
  selectedScenarioId.value = null
  writeLocation(true)
}

function onLocationChange(): void {
  readLocation()
}

onMounted(() => {
  if (!syncLocation.value || typeof window === 'undefined') {
    return
  }
  window.addEventListener('hashchange', onLocationChange)
  window.addEventListener('popstate', onLocationChange)
})

onBeforeUnmount(() => {
  if (typeof window === 'undefined') {
    return
  }
  window.removeEventListener('hashchange', onLocationChange)
  window.removeEventListener('popstate', onLocationChange)
})

provide(DESIGN_REVIEW_CONTEXT, {
  theme: currentTheme,
  themes,
  viewport: currentViewport,
  viewports: viewportOptions,
  zoom,
  motionMode,
  motionScale,
  reducedMotion,
  openComponent,
  openScenario,
  openView,
})
</script>

<template>
  <div
    class="dr-app"
    :data-review-color-scheme="colorScheme"
    :data-review-motion="motionMode"
    :data-review-reduced-motion="reducedMotion ? 'true' : 'false'"
    :data-review-zoom="zoom"
    :style="{ '--review-motion-scale': String(motionScale) }"
  >
    <header class="dr-topbar">
      <div class="dr-brand">
        <p class="dr-brand__eyebrow">DESIGN REVIEW</p>
        <h1 class="dr-brand__name">{{ props.catalog.project.name }}</h1>
        <p v-if="props.catalog.project.description" class="dr-brand__description">
          {{ props.catalog.project.description }}
        </p>
      </div>
      <div class="dr-toolbar" role="group" aria-label="审查控制">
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
        <label class="dr-field dr-field--inline">
          <span>查看</span>
          <select
            v-model="zoom"
            data-testid="zoom-select"
            aria-label="预览查看方式"
            :disabled="currentViewport.fit"
            :title="currentViewport.fit ? '适应容器按可用宽度重排，不使用缩放' : undefined"
          >
            <option value="scale">等比缩放</option>
            <option value="actual">原始大小</option>
          </select>
        </label>
        <label class="dr-field dr-field--inline">
          <span>列表</span>
          <select v-model="listDensity" data-testid="density-select" aria-label="列表密度">
            <option value="comfortable">舒适</option>
            <option value="compact">紧凑</option>
          </select>
        </label>
        <label class="dr-field dr-field--inline">
          <span>动效</span>
          <select v-model="motionMode" data-testid="motion-select" aria-label="动效模式">
            <option value="normal">正常 1×</option>
            <option value="slow">慢放 2×</option>
            <option value="reduce">减少动态效果</option>
          </select>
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
          :density="listDensity"
          @open="openScenario"
          @back="backToScenarios"
          @open-component="openComponent"
        />
        <ComponentsView
          v-else-if="activePage === 'components'"
          :model="model"
          :selected-id="selectedComponentId"
          :density="listDensity"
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
