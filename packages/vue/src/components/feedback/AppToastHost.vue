<!-- Toast 宿主：渲染 useToast 队列，按类型着色并自动消失。 -->
<script setup lang="ts">
import { useToast } from '../../composables/ui/useToast'

const { toasts, remove } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="app-toast-host" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="app-toast" tag="div" class="app-toast-host__list">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="app-toast"
          :class="`app-toast--${toast.kind}`"
          :role="toast.kind === 'error' ? 'alert' : 'status'"
          @click="remove(toast.id)"
        >
          {{ toast.text }}
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.app-toast-host {
  position: fixed;
  left: 50%;
  bottom: 28px;
  z-index: var(--infra-z-toast, 9999);
  transform: translateX(-50%);
  width: min(92vw, 420px);
  pointer-events: none;
}

.app-toast-host__list {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.app-toast {
  pointer-events: auto;
  max-width: 100%;
  padding: 10px 16px;
  border-radius: var(--infra-radius-lg, 10px);
  border: 1px solid var(--infra-border-color, #d0d7de);
  background: var(--infra-surface, #fff);
  color: var(--infra-text, #1f2328);
  font-size: 14px;
  line-height: 1.45;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.18);
  cursor: pointer;
  word-break: break-word;
}

.app-toast--success {
  border-color: var(--infra-success-border, #4ac26b);
  background: var(--infra-success-soft, #dafbe1);
  color: var(--infra-success-text, #116329);
}

.app-toast--error {
  border-color: var(--infra-danger-border, #ff8182);
  background: var(--infra-danger-soft, #ffebe9);
  color: var(--infra-danger, #cf222e);
}

.app-toast--info {
  border-color: var(--infra-primary-border, #54aeff);
  background: var(--infra-primary-soft, #ddf4ff);
  color: var(--infra-primary-text, #0a3069);
}

.app-toast-enter-active,
.app-toast-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.app-toast-enter-from,
.app-toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (prefers-reduced-motion: reduce) {
  .app-toast-enter-active,
  .app-toast-leave-active {
    transition: none;
  }
}
</style>
