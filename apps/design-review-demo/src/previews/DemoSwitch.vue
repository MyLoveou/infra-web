<script setup lang="ts">
import { useId } from 'vue'

const model = defineModel<boolean>({ default: false })

withDefaults(
  defineProps<{
    label?: string
    hint?: string
    disabled?: boolean
  }>(),
  { disabled: false },
)

const id = useId()
</script>

<template>
  <label class="demo-switch" :for="id" :data-disabled="disabled ? 'true' : 'false'">
    <input :id="id" v-model="model" class="demo-switch__input" type="checkbox" :disabled="disabled" />
    <span class="demo-switch__track" aria-hidden="true">
      <span class="demo-switch__thumb" />
    </span>
    <span class="demo-switch__text">
      <span v-if="label" class="demo-switch__label">{{ label }}</span>
      <span v-if="hint" class="demo-switch__hint">{{ hint }}</span>
    </span>
  </label>
</template>
