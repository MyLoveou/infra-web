<!-- 错误状态：标题、消息与重试按钮。 -->
<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    message?: string
    retryText?: string
  }>(),
  {
    title: '加载失败',
    message: '',
    retryText: '重试',
  },
)

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div class="app-error" role="alert">
    <div class="app-error__icon" aria-hidden="true">!</div>
    <p class="app-error__title">{{ title }}</p>
    <p v-if="message" class="app-error__message">{{ message }}</p>
    <button type="button" class="app-error__retry" @click="emit('retry')">
      {{ retryText }}
    </button>
    <slot />
  </div>
</template>

<style scoped>
.app-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 16px;
  text-align: center;
}

.app-error__icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--infra-danger-soft, #ffebe9);
  color: var(--infra-danger, #cf222e);
  font-weight: 700;
}

.app-error__title {
  margin: 0;
  font-weight: 600;
  color: var(--infra-text, #1f2328);
}

.app-error__message {
  margin: 0;
  max-width: 560px;
  font-size: 13px;
  color: var(--infra-muted, #656d76);
  word-break: break-word;
}

.app-error__retry {
  margin-top: 4px;
  padding: 6px 14px;
  border: 1px solid var(--infra-primary, #0969da);
  border-radius: var(--infra-radius, 6px);
  background: transparent;
  color: var(--infra-primary, #0969da);
  cursor: pointer;
  font: inherit;
}

.app-error__retry:hover {
  background: var(--infra-primary-soft, #ddf4ff);
}
</style>
