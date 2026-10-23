<!-- 通用媒体卡片：封面、标题、副标题、徽标、选中态与点击事件。 -->
<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    coverUrl?: string
    badge?: string
    selected?: boolean
    ratio?: number
    clickable?: boolean
    placeholder?: string
  }>(),
  {
    title: '',
    subtitle: '',
    coverUrl: '',
    badge: '',
    selected: false,
    ratio: 3 / 4,
    clickable: true,
    placeholder: '暂无封面',
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent | KeyboardEvent]
}>()

function onClick(event: MouseEvent): void {
  if (props.clickable) emit('click', event)
}

function onKeydown(event: KeyboardEvent): void {
  if (!props.clickable) return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('click', event)
  }
}
</script>

<template>
  <article
    class="app-media-card"
    :class="{ 'is-selected': selected, 'is-clickable': clickable }"
    :tabindex="clickable ? 0 : undefined"
    :role="clickable ? 'button' : undefined"
    :aria-pressed="clickable ? selected : undefined"
    @click="onClick"
    @keydown="onKeydown"
  >
    <div class="app-media-card__cover" :style="{ aspectRatio: String(ratio) }">
      <slot name="cover">
        <img
          v-if="coverUrl"
          class="app-media-card__image"
          :src="coverUrl"
          :alt="title || '封面'"
          loading="lazy"
          decoding="async"
        />
        <div v-else class="app-media-card__placeholder">{{ placeholder }}</div>
      </slot>
      <span v-if="badge" class="app-media-card__badge">{{ badge }}</span>
      <slot name="overlay" />
    </div>
    <div v-if="title || subtitle || $slots.default" class="app-media-card__body">
      <p v-if="title" class="app-media-card__title" :title="title">{{ title }}</p>
      <p v-if="subtitle" class="app-media-card__subtitle">{{ subtitle }}</p>
      <slot />
    </div>
    <div v-if="$slots.footer" class="app-media-card__footer">
      <slot name="footer" />
    </div>
  </article>
</template>

<style scoped>
.app-media-card {
  width: 100%;
  overflow: hidden;
  border: 1px solid var(--infra-border-color, #d0d7de);
  border-radius: var(--infra-radius-lg, 10px);
  background: var(--infra-surface, #fff);
  color: var(--infra-text, #1f2328);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.app-media-card.is-clickable {
  cursor: pointer;
}

.app-media-card.is-clickable:hover {
  border-color: var(--infra-primary, #0969da);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.app-media-card.is-selected {
  outline: 2px solid var(--infra-primary, #0969da);
  outline-offset: -2px;
}

.app-media-card__cover {
  position: relative;
  background: var(--infra-surface-muted, #f6f8fa);
  overflow: hidden;
}

.app-media-card__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.app-media-card__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--infra-muted, #656d76);
  font-size: 12px;
}

.app-media-card__badge {
  position: absolute;
  top: 6px;
  right: 6px;
  padding: 3px 6px;
  border-radius: 4px;
  background: var(--infra-primary, #0969da);
  color: #fff;
  font-size: 11px;
  line-height: 1;
}

.app-media-card__body {
  padding: 8px 10px;
}

.app-media-card__title {
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 1.4;
}

.app-media-card__subtitle {
  margin: 4px 0 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: var(--infra-muted, #656d76);
}

.app-media-card__footer {
  padding: 0 10px 10px;
}
</style>
