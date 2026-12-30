<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    tone?: 1 | 2 | 3 | 4
    selected?: boolean
    badge?: string
    noCover?: boolean
  }>(),
  { tone: 1, selected: false, noCover: false },
)

const emit = defineEmits<{
  toggle: []
}>()
</script>

<template>
  <button type="button" class="demo-card" :aria-pressed="selected" @click="emit('toggle')">
    <span v-if="noCover" class="demo-card__cover demo-card__cover--empty">无封面</span>
    <span v-else class="demo-card__cover" :data-tone="tone">
      <span v-if="badge" class="demo-card__badge">{{ badge }}</span>
      <span v-if="selected" class="demo-card__check" aria-hidden="true">✓</span>
    </span>
    <span class="demo-card__body">
      <span class="demo-card__title">{{ title }}</span>
      <span v-if="subtitle" class="demo-card__sub">{{ subtitle }}</span>
    </span>
  </button>
</template>
