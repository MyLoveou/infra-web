<script setup lang="ts">
import {
  consistencyStatusLabels,
  designStatusLabels,
  implementationStatusLabels,
} from '../labels'
import type { ReviewState } from '../types'

const props = defineProps<{
  status: ReviewState
}>()
</script>

<template>
  <div class="dr-badges">
    <span class="dr-badge" :data-kind="`design-${props.status.design}`">
      {{ designStatusLabels[props.status.design] }}
    </span>
    <span class="dr-badge" :data-kind="`implementation-${props.status.implementation}`">
      {{ implementationStatusLabels[props.status.implementation] }}
    </span>
    <span class="dr-badge" :data-kind="`consistency-${props.status.consistency}`">
      {{ consistencyStatusLabels[props.status.consistency] }}
    </span>
  </div>
</template>
