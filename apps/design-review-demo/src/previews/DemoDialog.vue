<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'

import DemoButton from './DemoButton.vue'

withDefaults(
  defineProps<{
    title: string
    description?: string
    confirmLabel?: string
    cancelLabel?: string
    danger?: boolean
  }>(),
  { description: '', confirmLabel: '确认', cancelLabel: '取消', danger: false },
)

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const titleId = useId()
const descriptionId = useId()
const dialogElement = ref<HTMLElement | null>(null)
let previousFocus: HTMLElement | null = null

function focusableElements(): HTMLElement[] {
  const root = dialogElement.value
  if (!root) {
    return []
  }
  return [...root.querySelectorAll<HTMLElement>('button, [href], input, select, textarea')].filter(
    (element) => !element.hasAttribute('disabled'),
  )
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('cancel')
    return
  }
  if (event.key !== 'Tab') {
    return
  }
  const items = focusableElements()
  if (!items.length) {
    event.preventDefault()
    return
  }
  const first = items[0]
  const last = items[items.length - 1]
  const active = document.activeElement
  const focusInside = active instanceof Node && Boolean(dialogElement.value?.contains(active))
  if (event.shiftKey) {
    if (!focusInside || active === first) {
      event.preventDefault()
      last.focus()
    }
  } else if (!focusInside || active === last) {
    event.preventDefault()
    first.focus()
  }
}

onMounted(() => {
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  document.addEventListener('keydown', onKeydown)
  void nextTick(() => {
    const buttons = [
      ...(dialogElement.value?.querySelectorAll<HTMLButtonElement>('.demo-dialog__actions .demo-btn') ?? []),
    ]
    const safeAction =
      buttons.find((button) => button.dataset.variant === 'secondary') ?? buttons[0]
    safeAction?.focus()
  })
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  if (previousFocus?.isConnected) {
    previousFocus.focus()
  }
})
</script>

<template>
  <div class="demo-dialog-backdrop">
    <section
      ref="dialogElement"
      class="demo-dialog"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      :aria-describedby="description ? descriptionId : undefined"
    >
      <h4 :id="titleId" class="demo-dialog__title">{{ title }}</h4>
      <p v-if="description" :id="descriptionId" class="demo-dialog__desc">{{ description }}</p>
      <div class="demo-dialog__actions">
        <DemoButton variant="secondary" @click="emit('cancel')">{{ cancelLabel }}</DemoButton>
        <DemoButton :variant="danger ? 'danger' : 'primary'" @click="emit('confirm')">
          {{ confirmLabel }}
        </DemoButton>
      </div>
    </section>
  </div>
</template>
