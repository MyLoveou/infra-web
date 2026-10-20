<!-- 空状态：图标、标题、描述与操作插槽。 -->
<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    title?: string
    text?: string
    description?: string
  }>(),
  {
    title: '',
    text: '',
    description: '',
  },
)

const resolvedTitle = computed(() => props.title || props.text || '暂无数据')
</script>

<template>
  <div class="app-empty" role="status">
    <div class="app-empty__icon" aria-hidden="true">
      <slot name="icon">∅</slot>
    </div>
    <p class="app-empty__title">{{ resolvedTitle }}</p>
    <p v-if="description" class="app-empty__description">{{ description }}</p>
    <div v-if="$slots.action || $slots.default" class="app-empty__actions">
      <slot name="action" />
      <slot />
    </div>
  </div>
</template>

<style scoped>
.app-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 16px;
  text-align: center;
  color: var(--infra-muted, #656d76);
  border: 1px dashed var(--infra-border-color, #d0d7de);
  border-radius: var(--infra-radius-lg, 10px);
  background: var(--infra-surface-muted, #f6f8fa);
}

.app-empty__icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--infra-surface, #fff);
  font-size: 18px;
}

.app-empty__title {
  margin: 0;
  font-weight: 600;
  color: var(--infra-text, #1f2328);
}

.app-empty__description {
  margin: 0;
  font-size: 13px;
}

.app-empty__actions {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}
</style>
