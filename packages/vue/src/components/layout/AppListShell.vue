<!-- 列表页骨架：标题、工具栏、加载 / 空 / 错误状态与分页。 -->
<script setup lang="ts">
import { computed } from 'vue'

import AppPager from '../data/AppPager.vue'
import AppEmptyState from '../feedback/AppEmptyState.vue'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    loading?: boolean
    error?: string | null
    empty?: boolean
    emptyText?: string
    showPager?: boolean
    page?: number
    totalPages?: number
    count?: number
  }>(),
  {
    subtitle: '',
    loading: false,
    error: null,
    empty: false,
    emptyText: '暂无数据',
    showPager: false,
    page: 1,
    totalPages: 1,
    count: 0,
  },
)

const emit = defineEmits<{
  refresh: []
  'update:page': [page: number]
}>()

const isRefreshing = computed(() => Boolean(props.loading && !props.empty))
</script>

<template>
  <div class="app-list-shell">
    <header class="app-list-shell__head">
      <div class="app-list-shell__titles">
        <h1>{{ title }}</h1>
        <p v-if="subtitle" class="app-list-shell__subtitle">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.actions" class="app-list-shell__actions">
        <slot name="actions" />
      </div>
    </header>

    <div v-if="$slots.before" class="app-list-shell__before">
      <slot name="before" />
    </div>

    <div v-if="$slots.toolbar" class="app-list-shell__toolbar">
      <slot name="toolbar" />
    </div>

    <p v-if="error" class="app-list-shell__error" role="alert">{{ error }}</p>
    <p v-if="loading && empty" class="app-list-shell__loading" role="status">加载中…</p>

    <div
      v-if="!empty"
      class="app-list-shell__content"
      :class="{ 'is-refreshing': isRefreshing }"
      :aria-busy="isRefreshing"
    >
      <slot />
      <div v-if="isRefreshing" class="app-list-shell__refresh-bar" aria-hidden="true" />
    </div>

    <AppEmptyState v-else-if="!loading" :text="emptyText">
      <template v-if="$slots.empty" #action>
        <slot name="empty" />
      </template>
    </AppEmptyState>

    <AppPager
      v-if="showPager && !empty"
      :page="page"
      :total-pages="totalPages"
      :count="count"
      :busy="loading"
      @update:page="emit('update:page', $event)"
      @refresh="emit('refresh')"
    />

    <div v-if="$slots.footer" class="app-list-shell__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.app-list-shell {
  max-width: 1100px;
}

.app-list-shell__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px 16px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.app-list-shell__titles h1 {
  margin: 0;
  font-size: 22px;
  color: var(--infra-text, #1f2328);
}

.app-list-shell__subtitle {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--infra-muted, #656d76);
}

.app-list-shell__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.app-list-shell__toolbar {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.app-list-shell__before {
  margin-bottom: 14px;
}

.app-list-shell__footer {
  margin-top: 16px;
}

.app-list-shell__error {
  margin: 8px 0 16px;
  padding: 10px 12px;
  border-radius: var(--infra-radius, 6px);
  background: var(--infra-danger-soft, #ffebe9);
  color: var(--infra-danger, #cf222e);
  font-size: 13px;
}

.app-list-shell__loading {
  margin: 8px 0 16px;
  color: var(--infra-muted, #656d76);
}

.app-list-shell__content {
  position: relative;
  transition: opacity 0.15s ease;
}

.app-list-shell__content.is-refreshing {
  opacity: 0.72;
  pointer-events: none;
}

.app-list-shell__refresh-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--infra-primary-soft, #ddf4ff) 20%,
    var(--infra-primary, #0969da) 50%,
    var(--infra-primary-soft, #ddf4ff) 80%,
    transparent 100%
  );
  background-size: 200% 100%;
  animation: app-list-refresh-bar 0.9s ease-in-out infinite;
}

@keyframes app-list-refresh-bar {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -100% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-list-shell__refresh-bar {
    animation: none;
  }
}
</style>
