<script setup lang="ts">
import type { Component } from 'vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import { useDesignReview } from '../context'
import { computePreviewScale } from '../preview'
import { rawComponent } from '../raw'

const props = defineProps<{
  component: Component
  title?: string
  description?: string
}>()

const { theme, viewport, zoom, motionMode, motionScale, reducedMotion } = useDesignReview()
const preview = computed(() => rawComponent(props.component))
const colorScheme = computed(() => theme.value?.mode ?? 'light')

const scrollRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLElement | null>(null)
const availableWidth = ref(0)
const canvasHeight = ref(0)
let resizeObserver: ResizeObserver | null = null

function measure(): void {
  const scroll = scrollRef.value
  if (scroll) {
    const style = getComputedStyle(scroll)
    const padding = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)
    availableWidth.value = Math.max(0, Math.round(scroll.clientWidth - padding))
  }
  if (canvasRef.value) {
    canvasHeight.value = canvasRef.value.offsetHeight
  }
}

onMounted(() => {
  void nextTick(measure)
  window.addEventListener('resize', measure)
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(measure)
    if (scrollRef.value) {
      resizeObserver.observe(scrollRef.value)
    }
    if (canvasRef.value) {
      resizeObserver.observe(canvasRef.value)
    }
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', measure)
  resizeObserver?.disconnect()
  resizeObserver = null
})

const scale = computed(() =>
  computePreviewScale({
    availableWidth: availableWidth.value,
    viewport: viewport.value,
    zoom: zoom.value,
  }),
)
const scaled = computed(() => !viewport.value.fit && zoom.value === 'scale' && scale.value < 1)

const layoutStyle = computed<Record<string, string>>(() => {
  if (viewport.value.fit) {
    return { width: '100%' } as Record<string, string>
  }
  if (scaled.value) {
    const style: Record<string, string> = {
      width: `${availableWidth.value}px`,
    }
    style.height = `${Math.ceil(canvasHeight.value * scale.value)}px`
    return style
  }
  return { width: `${viewport.value.width}px` } as Record<string, string>
})

const canvasStyle = computed<Record<string, string>>(() => ({
  width: viewport.value.fit ? '100%' : `${viewport.value.width}px`,
  ...(scaled.value ? { transform: `scale(${scale.value})` } : {}),
  '--review-motion-scale': String(motionScale.value),
}))

const designLabel = computed(() => (viewport.value.fit ? '按容器' : `${viewport.value.width}px`))
const availableLabel = computed(() =>
  availableWidth.value > 0 ? `${availableWidth.value}px` : '—',
)
const displayLabel = computed(() => {
  if (viewport.value.fit || scaled.value) {
    return availableWidth.value > 0 ? `${availableWidth.value}px` : '—'
  }
  return `${viewport.value.width}px`
})
const scaleLabel = computed(() => {
  if (viewport.value.fit) {
    return '重排'
  }
  if (zoom.value !== 'scale') {
    return '100%'
  }
  return `${Math.round(scale.value * 100)}%`
})
const themeLabel = computed(() => theme.value?.label ?? '默认')
const motionLabel = computed(() => {
  if (motionMode.value === 'reduce') {
    return '减少'
  }
  if (motionMode.value === 'slow') {
    return '慢放 2×'
  }
  return '正常 1×'
})
const modeHint = computed(() => {
  if (viewport.value.fit) {
    return '适应容器：按可用宽度重排，不保留设计宽度。'
  }
  if (zoom.value === 'scale') {
    return '等比缩放：保持设计宽度，按可用宽度缩小查看，不触发重排。'
  }
  return '原始大小：按设计宽度显示；超出可用宽度时可横向滚动。'
})
const readoutHint = computed(() => [modeHint.value, viewport.value.hint].filter(Boolean).join(' '))
</script>

<template>
  <section class="dr-preview" data-testid="preview-stage">
    <header v-if="props.title || props.description" class="dr-preview__head">
      <h4 v-if="props.title" class="dr-preview__title">{{ props.title }}</h4>
      <p v-if="props.description" class="dr-preview__description">{{ props.description }}</p>
    </header>
    <div ref="scrollRef" class="dr-preview__scroll">
      <div class="dr-preview__layout" :style="layoutStyle" data-testid="preview-layout">
        <div
          ref="canvasRef"
          class="dr-preview__canvas"
          data-testid="preview-canvas"
          :style="canvasStyle"
          :data-review-viewport="viewport.id"
          :data-review-fit="viewport.fit ? 'true' : 'false'"
          :data-review-zoom="zoom"
          :data-review-color-scheme="colorScheme"
          :data-review-theme="theme?.id"
          :data-review-motion="motionMode"
          :data-review-reduced-motion="reducedMotion ? 'true' : 'false'"
        >
          <component :is="preview" />
        </div>
      </div>
    </div>
    <footer class="dr-preview__readout" data-testid="preview-readout">
      <span class="dr-readout__item">
        <span class="dr-readout__label">设计</span>
        <strong data-readout="design">{{ designLabel }}</strong>
      </span>
      <span class="dr-readout__item">
        <span class="dr-readout__label">可用</span>
        <strong data-readout="available">{{ availableLabel }}</strong>
      </span>
      <span class="dr-readout__item">
        <span class="dr-readout__label">显示</span>
        <strong data-readout="display">{{ displayLabel }}</strong>
      </span>
      <span class="dr-readout__item">
        <span class="dr-readout__label">缩放</span>
        <strong data-readout="scale">{{ scaleLabel }}</strong>
      </span>
      <span class="dr-readout__item">
        <span class="dr-readout__label">主题</span>
        <strong data-readout="theme">{{ themeLabel }}</strong>
      </span>
      <span class="dr-readout__item">
        <span class="dr-readout__label">动效</span>
        <strong data-readout="motion">{{ motionLabel }}</strong>
      </span>
      <span class="dr-preview__readout-hint">{{ readoutHint }}</span>
    </footer>
  </section>
</template>
