<script setup lang="ts">
import { useId } from 'vue'

const model = defineModel<string>({ default: '' })

withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    hint?: string
    error?: string
    disabled?: boolean
    type?: 'text' | 'password' | 'search'
  }>(),
  { type: 'text' },
)

const id = useId()
const messageId = `${id}-message`
</script>

<template>
  <div class="demo-field" :data-invalid="error ? 'true' : 'false'">
    <label v-if="label" class="demo-field__label" :for="id">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      class="demo-input"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error || hint ? messageId : undefined"
    />
    <span v-if="error" :id="messageId" class="demo-field__error" role="alert">{{ error }}</span>
    <span v-else-if="hint" :id="messageId" class="demo-field__hint">{{ hint }}</span>
  </div>
</template>
