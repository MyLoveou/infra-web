<script setup lang="ts">
import type { ReviewGap } from '../types'

withDefaults(
  defineProps<{
    gaps: ReviewGap[]
    emptyText?: string
  }>(),
  { emptyText: '' },
)
</script>

<template>
  <span class="dr-gaps">
    <span v-for="gap in gaps" :key="gap.code" class="dr-gap-tag">{{ gap.label }}</span>
    <span v-if="!gaps.length && emptyText" class="dr-gap-tag dr-gap-tag--complete">
      {{ emptyText }}
    </span>
  </span>
</template>
