<!-- 只读模式提示条，支持紧凑模式与自定义文案。 -->
<script setup lang="ts">
withDefaults(
  defineProps<{
    compact?: boolean
    text?: string
  }>(),
  {
    compact: false,
    text: '当前为只读模式，编辑入口已关闭。',
  },
)
</script>

<template>
  <div class="app-readonly" :class="{ 'is-compact': compact }" role="status">
    <span class="app-readonly__icon" aria-hidden="true">!</span>
    <span>{{ text }}</span>
  </div>
</template>

<style scoped>
.app-readonly {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 0 16px;
  padding: 10px 12px;
  border: 1px solid var(--infra-warning-border, #f0c36d);
  border-radius: var(--infra-radius, 6px);
  background: var(--infra-warning-soft, #fff8e6);
  color: var(--infra-warning-text, #7a5b00);
  font-size: 13px;
  line-height: 1.45;
}

.app-readonly.is-compact {
  margin: 6px 0 0;
  padding: 6px 10px;
  font-size: 12px;
}

.app-readonly__icon {
  flex-shrink: 0;
  font-weight: 700;
}
</style>
