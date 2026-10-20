<!-- 视图切换：外部传入 items，支持 v-model 与禁用项。 -->
<script setup lang="ts" generic="T extends string | number">
import type { ViewSwitchItem } from '../types'

const props = withDefaults(
  defineProps<{
    modelValue: T
    items: readonly ViewSwitchItem<T>[]
    ariaLabel?: string
    disabled?: boolean
  }>(),
  {
    ariaLabel: '视图切换',
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: T]
  change: [value: T]
}>()

function select(item: ViewSwitchItem<T>): void {
  if (props.disabled || item.disabled || item.value === props.modelValue) return
  emit('update:modelValue', item.value)
  emit('change', item.value)
}
</script>

<template>
  <div class="app-view-switch" role="group" :aria-label="ariaLabel">
    <button
      v-for="item in items"
      :key="String(item.value)"
      type="button"
      class="app-view-switch__item"
      :class="{ 'is-active': item.value === modelValue }"
      :disabled="disabled || item.disabled"
      :aria-pressed="item.value === modelValue"
      @click="select(item)"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<style scoped>
.app-view-switch {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--infra-border-color, #d0d7de);
  border-radius: var(--infra-radius, 6px);
  overflow: hidden;
}

.app-view-switch__item {
  border: 0;
  background: transparent;
  color: var(--infra-muted, #656d76);
  padding: 5px 12px;
  font-size: 13px;
  font: inherit;
  cursor: pointer;
}

.app-view-switch__item + .app-view-switch__item {
  border-left: 1px solid var(--infra-border-color, #d0d7de);
}

.app-view-switch__item.is-active {
  background: var(--infra-surface-muted, #f6f8fa);
  color: var(--infra-text, #1f2328);
  font-weight: 600;
}

.app-view-switch__item:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
