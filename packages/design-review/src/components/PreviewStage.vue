<script setup lang="ts">
import type { Component } from 'vue'
import { computed } from 'vue'

import { useDesignReview } from '../context'
import { rawComponent } from '../raw'

const props = defineProps<{
  component: Component
  title?: string
  description?: string
}>()

const { theme, viewport, reducedMotion } = useDesignReview()
const preview = computed(() => rawComponent(props.component))
const colorScheme = computed(() => theme.value?.mode ?? 'light')
const canvasStyle = computed(() =>
  viewport.value.fit ? { width: '100%' } : { width: `${viewport.value.width}px` },
)
</script>

<template>
  <section class="dr-preview" data-testid="preview-stage">
    <header v-if="props.title || props.description" class="dr-preview__head">
      <h4 v-if="props.title" class="dr-preview__title">{{ props.title }}</h4>
      <p v-if="props.description" class="dr-preview__description">{{ props.description }}</p>
    </header>
    <div class="dr-preview__scroll">
      <div
        class="dr-preview__canvas"
        data-testid="preview-canvas"
        :style="canvasStyle"
        :data-review-viewport="viewport.id"
        :data-review-fit="viewport.fit ? 'true' : 'false'"
        :data-review-color-scheme="colorScheme"
        :data-review-theme="theme?.id"
        :data-review-reduced-motion="reducedMotion ? 'true' : 'false'"
      >
        <component :is="preview" />
      </div>
    </div>
  </section>
</template>
