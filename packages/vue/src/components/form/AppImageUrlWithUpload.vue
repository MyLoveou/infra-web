<!-- 图片 URL 输入 + 本地文件上传 + 外链镜像，上传与镜像逻辑由外部注入。 -->
<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    upload?: (file: File) => Promise<string>
    mirror?: (url: string) => Promise<{ url: string; mirrored: boolean }>
    isExternalUrl?: (url: string) => boolean
    disabled?: boolean
    label?: string
    placeholder?: string
    buttonLabel?: string
    accept?: string
    hint?: string
  }>(),
  {
    upload: undefined,
    mirror: undefined,
    isExternalUrl: undefined,
    disabled: false,
    label: '',
    placeholder: 'https://example.com/image.png',
    buttonLabel: '上传图片',
    accept: 'image/png,image/jpeg,image/jpg,image/webp,image/gif',
    hint: '支持 png / jpg / webp / gif，通常不超过 5MB；外链图片可在失焦后自动镜像。',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  uploaded: [url: string]
  mirrored: [url: string]
  error: [error: unknown]
}>()

const fileRef = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const mirroring = ref(false)

function isHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim())
}

function shouldMirror(url: string): boolean {
  if (!isHttpUrl(url)) return false
  if (props.isExternalUrl) return props.isExternalUrl(url)
  if (typeof window !== 'undefined' && url.startsWith(window.location.origin)) return false
  return true
}

function pickFile(): void {
  if (props.disabled || uploading.value || !props.upload) return
  fileRef.value?.click()
}

async function onFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || props.disabled || !props.upload) return

  uploading.value = true
  try {
    const url = (await props.upload(file)).trim()
    if (!url) throw new Error('上传接口未返回 URL')
    emit('update:modelValue', url)
    emit('uploaded', url)
  } catch (error) {
    emit('error', error)
  } finally {
    uploading.value = false
  }
}

async function onUrlBlur(): Promise<void> {
  const url = props.modelValue.trim()
  if (!url || props.disabled || uploading.value || mirroring.value) return
  if (!props.mirror || !shouldMirror(url)) return

  mirroring.value = true
  try {
    const result = await props.mirror(url)
    const next = result.url.trim()
    if (result.mirrored && next && next !== url) {
      emit('update:modelValue', next)
      emit('mirrored', next)
    }
  } catch (error) {
    emit('error', error)
  } finally {
    mirroring.value = false
  }
}
</script>

<template>
  <div class="app-image-url">
    <div class="app-image-url__row">
      <input
        class="app-image-url__input"
        type="text"
        :value="modelValue"
        :disabled="disabled || mirroring"
        :aria-label="label || placeholder"
        :placeholder="placeholder"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        @blur="onUrlBlur"
      />
      <button
        v-if="upload"
        type="button"
        class="app-image-url__button"
        :disabled="disabled || uploading || mirroring"
        @click="pickFile"
      >
        {{ uploading ? '上传中…' : mirroring ? '镜像中…' : buttonLabel }}
      </button>
    </div>
    <input
      ref="fileRef"
      type="file"
      class="app-image-url__file"
      :accept="accept"
      tabindex="-1"
      aria-hidden="true"
      @change="onFileChange"
    />
    <p v-if="hint" class="app-image-url__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.app-image-url {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  min-width: 0;
}

.app-image-url__row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: stretch;
  width: 100%;
}

.app-image-url__input {
  flex: 1 1 12rem;
  min-width: 0;
  padding: 7px 8px;
  border: 1px solid var(--infra-border-color, #d0d7de);
  border-radius: var(--infra-radius, 6px);
  background: var(--infra-surface, #fff);
  color: inherit;
  font: inherit;
}

.app-image-url__input:focus {
  outline: 2px solid var(--infra-primary-soft, #ddf4ff);
  border-color: var(--infra-primary, #0969da);
}

.app-image-url__button {
  flex: 0 0 auto;
  padding: 7px 12px;
  border: 1px solid var(--infra-primary, #0969da);
  border-radius: var(--infra-radius, 6px);
  background: transparent;
  color: var(--infra-primary, #0969da);
  cursor: pointer;
  font: inherit;
  white-space: nowrap;
}

.app-image-url__button:not(:disabled):hover {
  background: var(--infra-primary-soft, #ddf4ff);
}

.app-image-url__button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.app-image-url__file {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.app-image-url__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.35;
  color: var(--infra-muted, #656d76);
}
</style>
