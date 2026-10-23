<!-- 确认对话框：Teleport、ESC 关闭、焦点恢复与 loading 状态。 -->
<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    message?: string
    confirmText?: string
    cancelText?: string
    loading?: boolean
    closeOnBackdrop?: boolean
  }>(),
  {
    title: '确认操作',
    message: '',
    confirmText: '确定',
    cancelText: '取消',
    loading: false,
    closeOnBackdrop: true,
  },
)

const emit = defineEmits<{
  'update:open': [open: boolean]
  confirm: []
  cancel: []
}>()

const panelRef = ref<HTMLElement | null>(null)
const confirmRef = ref<HTMLButtonElement | null>(null)
let lastActive: HTMLElement | null = null

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function trapFocus(event: KeyboardEvent): void {
  const panel = panelRef.value
  if (!panel) return
  const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (item) => item.offsetParent !== null,
  )
  if (items.length === 0) return
  const first = items[0]
  const last = items[items.length - 1]
  const active = document.activeElement
  if (!panel.contains(active)) {
    event.preventDefault()
    first.focus()
    return
  }
  if (event.shiftKey && active === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

function cancel(): void {
  if (props.loading) return
  emit('update:open', false)
  emit('cancel')
}

function confirm(): void {
  if (!props.loading) emit('confirm')
}

function onKeydown(event: KeyboardEvent): void {
  if (!props.open) return
  if (event.key === 'Escape') {
    event.preventDefault()
    cancel()
    return
  }
  if (event.key === 'Tab') trapFocus(event)
}

watch(
  () => props.open,
  async (open) => {
    if (typeof document === 'undefined') return
    if (open) {
      lastActive = document.activeElement instanceof HTMLElement ? document.activeElement : null
      document.addEventListener('keydown', onKeydown)
      await nextTick()
      confirmRef.value?.focus()
    } else {
      document.removeEventListener('keydown', onKeydown)
      lastActive?.focus()
      lastActive = null
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('keydown', onKeydown)
  lastActive?.focus()
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="app-dialog"
      role="presentation"
      @click.self="closeOnBackdrop && cancel()"
    >
      <div
        ref="panelRef"
        class="app-dialog__panel"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <h2 class="app-dialog__title">{{ title }}</h2>
        <p v-if="message" class="app-dialog__message">{{ message }}</p>
        <slot />
        <div class="app-dialog__actions">
          <button type="button" class="app-dialog__btn" :disabled="loading" @click="cancel">
            {{ cancelText }}
          </button>
          <button
            ref="confirmRef"
            type="button"
            class="app-dialog__btn app-dialog__btn--primary"
            :disabled="loading"
            @click="confirm"
          >
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.app-dialog {
  position: fixed;
  inset: 0;
  z-index: var(--infra-z-dialog, 1000);
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.45);
}

.app-dialog__panel {
  width: min(100%, 420px);
  padding: 20px;
  border-radius: var(--infra-radius-lg, 10px);
  background: var(--infra-surface, #fff);
  color: var(--infra-text, #1f2328);
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.2);
}

.app-dialog__title {
  margin: 0 0 8px;
  font-size: 16px;
}

.app-dialog__message {
  margin: 0 0 16px;
  font-size: 14px;
  color: var(--infra-muted, #656d76);
  word-break: break-word;
}

.app-dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.app-dialog__btn {
  padding: 7px 14px;
  border: 1px solid var(--infra-border-color, #d0d7de);
  border-radius: var(--infra-radius, 6px);
  background: var(--infra-surface, #fff);
  color: inherit;
  cursor: pointer;
  font: inherit;
}

.app-dialog__btn--primary {
  border-color: var(--infra-primary, #0969da);
  background: var(--infra-primary, #0969da);
  color: #fff;
}

.app-dialog__btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
