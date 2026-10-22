<!-- 带省略号的多页分页器，适合页数较多的列表。 -->
<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    page: number
    totalPages: number
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    disabled: false,
    ariaLabel: '分页',
  },
)

const emit = defineEmits<{
  'update:page': [page: number]
}>()

const pages = computed<Array<number | 'ellipsis'>>(() => {
  const total = Math.max(1, props.totalPages)
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

  const current = Math.min(Math.max(1, props.page), total)
  const visible = new Set<number>([1, total, current - 1, current, current + 1])
  if (current <= 3) {
    visible.add(2)
    visible.add(3)
    visible.add(4)
  }
  if (current >= total - 2) {
    visible.add(total - 3)
    visible.add(total - 2)
    visible.add(total - 1)
  }

  const sorted = [...visible].filter((value) => value >= 1 && value <= total).sort((a, b) => a - b)
  const result: Array<number | 'ellipsis'> = []
  sorted.forEach((value, index) => {
    const previous = sorted[index - 1]
    if (previous !== undefined && value - previous > 1) result.push('ellipsis')
    result.push(value)
  })
  return result
})

function go(target: number): void {
  if (props.disabled) return
  const max = Math.max(1, props.totalPages)
  const next = Math.min(Math.max(1, target), max)
  if (next !== props.page) emit('update:page', next)
}
</script>

<template>
  <nav class="app-pagination" :aria-label="ariaLabel">
    <button
      type="button"
      class="app-pagination__btn"
      :disabled="disabled || page <= 1"
      aria-label="上一页"
      @click="go(page - 1)"
    >
      ‹
    </button>

    <template v-for="(item, index) in pages" :key="`${item}-${index}`">
      <span v-if="item === 'ellipsis'" class="app-pagination__ellipsis" aria-hidden="true">…</span>
      <button
        v-else
        type="button"
        class="app-pagination__btn"
        :class="{ 'is-active': item === page }"
        :aria-current="item === page ? 'page' : undefined"
        :disabled="disabled"
        @click="go(item)"
      >
        {{ item }}
      </button>
    </template>

    <button
      type="button"
      class="app-pagination__btn"
      :disabled="disabled || page >= totalPages"
      aria-label="下一页"
      @click="go(page + 1)"
    >
      ›
    </button>
  </nav>
</template>

<style scoped>
.app-pagination {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.app-pagination__btn {
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--infra-border-color, #d0d7de);
  border-radius: var(--infra-radius, 6px);
  background: var(--infra-surface, #fff);
  color: var(--infra-text, #1f2328);
  cursor: pointer;
  font: inherit;
}

.app-pagination__btn:hover:not(:disabled) {
  border-color: var(--infra-primary, #0969da);
  color: var(--infra-primary, #0969da);
}

.app-pagination__btn.is-active {
  border-color: var(--infra-primary, #0969da);
  background: var(--infra-primary, #0969da);
  color: #fff;
}

.app-pagination__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.app-pagination__ellipsis {
  min-width: 24px;
  text-align: center;
  color: var(--infra-muted, #656d76);
}
</style>
