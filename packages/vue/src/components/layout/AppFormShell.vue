<!-- 表单页骨架：标题、返回、分区导航、只读提示与加载 / 错误状态。 -->
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { pushListReturn, useListReturnStash } from '../../composables/router/useListRouteQuery'
import AppReadonlyBanner from './AppReadonlyBanner.vue'
import type { FormSection } from '../types'

const props = withDefaults(
  defineProps<{
    title: string
    backTo?: string
    backText?: string
    sections?: FormSection[]
    readonly?: boolean
    loading?: boolean
    error?: string | null
  }>(),
  {
    backTo: '',
    backText: '返回列表',
    sections: () => [],
    readonly: false,
    loading: false,
    error: null,
  },
)

const emit = defineEmits<{
  back: []
}>()

const route = useRoute()
const router = useRouter()
const activeSection = ref(props.sections[0]?.id ?? '')
let observer: IntersectionObserver | null = null

useListReturnStash(props.backTo)

function goBack(): void {
  if (props.backTo) {
    void pushListReturn(router, props.backTo, route.query)
    return
  }
  emit('back')
}

function scrollToSection(id: string): void {
  const element = document.getElementById(id)
  if (!element) return
  element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  activeSection.value = id
}

onMounted(() => {
  if (!props.sections.length || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target.id) activeSection.value = entry.target.id
      }
    },
    { rootMargin: '-20% 0px -60% 0px', threshold: 0 },
  )
  for (const section of props.sections) {
    const element = document.getElementById(section.id)
    if (element) observer.observe(element)
  }
})

onUnmounted(() => {
  observer?.disconnect()
})
</script>

<template>
  <div class="app-form-shell">
    <header class="app-form-shell__head">
      <div>
        <h1>{{ title }}</h1>
        <AppReadonlyBanner v-if="readonly" compact />
      </div>
      <div class="app-form-shell__head-actions">
        <slot name="actions" />
        <button type="button" class="app-form-shell__back" @click="goBack">
          {{ backText }}
        </button>
      </div>
    </header>

    <nav v-if="sections.length" class="app-form-shell__nav" aria-label="表单分区">
      <button
        v-for="section in sections"
        :key="section.id"
        type="button"
        class="app-form-shell__nav-btn"
        :class="{ 'is-active': activeSection === section.id }"
        @click="scrollToSection(section.id)"
      >
        {{ section.label }}
      </button>
    </nav>

    <p v-if="error" class="app-form-shell__error" role="alert">{{ error }}</p>
    <p v-if="loading" class="app-form-shell__loading" role="status">加载中…</p>

    <div v-else class="app-form-shell__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.app-form-shell {
  max-width: 860px;
}

.app-form-shell__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.app-form-shell__head h1 {
  margin: 0 0 6px;
  font-size: 22px;
  color: var(--infra-text, #1f2328);
}

.app-form-shell__head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.app-form-shell__back {
  padding: 6px 12px;
  border: 1px solid var(--infra-border-color, #d0d7de);
  border-radius: var(--infra-radius, 6px);
  background: var(--infra-surface, #fff);
  color: inherit;
  cursor: pointer;
  font: inherit;
}

.app-form-shell__back:hover {
  border-color: var(--infra-primary, #0969da);
  color: var(--infra-primary, #0969da);
}

.app-form-shell__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
  padding: 6px;
  border: 1px solid var(--infra-border-color, #d0d7de);
  border-radius: var(--infra-radius-lg, 10px);
  background: var(--infra-surface-muted, #f6f8fa);
  position: sticky;
  top: 0;
  z-index: 5;
}

.app-form-shell__nav-btn {
  border: none;
  border-radius: var(--infra-radius, 6px);
  padding: 6px 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  color: var(--infra-muted, #656d76);
  background: transparent;
  font-family: inherit;
}

.app-form-shell__nav-btn.is-active,
.app-form-shell__nav-btn:hover {
  color: var(--infra-primary, #0969da);
  background: var(--infra-primary-soft, #ddf4ff);
}

.app-form-shell__error {
  margin: 8px 0 16px;
  padding: 10px 12px;
  border-radius: var(--infra-radius, 6px);
  background: var(--infra-danger-soft, #ffebe9);
  color: var(--infra-danger, #cf222e);
  font-size: 13px;
}

.app-form-shell__loading {
  margin: 8px 0 16px;
  color: var(--infra-muted, #656d76);
}

.app-form-shell__body :deep(.form-section) {
  scroll-margin-top: 64px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--infra-border-color, #d0d7de);
}

.app-form-shell__body :deep(.form-section:last-child) {
  border-bottom: none;
}

.app-form-shell__body :deep(.form-section-title) {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--infra-text, #1f2328);
}
</style>
