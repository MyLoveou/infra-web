<!-- 上一页 / 下一页 + 刷新 + 总数的简洁分页器。 -->
<script setup lang="ts">
withDefaults(
  defineProps<{
    page: number
    totalPages: number
    count?: number
    busy?: boolean
    prevText?: string
    nextText?: string
    refreshText?: string
    countText?: string
  }>(),
  {
    count: 0,
    busy: false,
    prevText: '上一页',
    nextText: '下一页',
    refreshText: '刷新',
    countText: '共 {count} 条',
  },
)

const emit = defineEmits<{
  'update:page': [page: number]
  refresh: []
}>()
</script>

<template>
  <div class="app-pager">
    <button
      type="button"
      class="app-pager__btn"
      :disabled="busy || page <= 1"
      @click="emit('update:page', page - 1)"
    >
      {{ prevText }}
    </button>
    <span class="app-pager__info">
      第 {{ page }} / {{ totalPages }} 页 · {{ countText.replace('{count}', String(count)) }}
    </span>
    <button
      type="button"
      class="app-pager__btn"
      :disabled="busy || page >= totalPages"
      @click="emit('update:page', page + 1)"
    >
      {{ nextText }}
    </button>
    <button type="button" class="app-pager__btn" :disabled="busy" @click="emit('refresh')">
      {{ refreshText }}
    </button>
  </div>
</template>

<style scoped>
.app-pager {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 16px;
  flex-wrap: wrap;
}

.app-pager__btn {
  padding: 6px 12px;
  border: 1px solid var(--infra-border-color, #d0d7de);
  border-radius: var(--infra-radius, 6px);
  background: var(--infra-surface, #fff);
  color: inherit;
  cursor: pointer;
  font: inherit;
}

.app-pager__btn:not(:disabled):hover {
  border-color: var(--infra-primary, #0969da);
  color: var(--infra-primary, #0969da);
}

.app-pager__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.app-pager__info {
  font-size: 13px;
  color: var(--infra-muted, #656d76);
}
</style>
