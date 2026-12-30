<script setup lang="ts">
import DemoButton from './DemoButton.vue'

withDefaults(
  defineProps<{
    kind?: 'info' | 'success' | 'error'
    message: string
    actionLabel?: string
  }>(),
  { kind: 'info' },
)

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="demo-toast" :data-kind="kind" :role="kind === 'error' ? 'alert' : 'status'">
    <span class="demo-toast__message">{{ message }}</span>
    <DemoButton
      v-if="actionLabel"
      class="demo-toast__action"
      variant="ghost"
      size="sm"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </DemoButton>
  </div>
</template>
