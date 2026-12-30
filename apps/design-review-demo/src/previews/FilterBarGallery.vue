<script setup lang="ts">
import { computed, ref } from 'vue'

import { demoCategories, demoItems, filterDemoItems } from '../demoData'
import DemoFilterBar from './DemoFilterBar.vue'
import DemoMediaCard from './DemoMediaCard.vue'

const query = ref('')
const sort = ref('recent')
const category = ref('all')
const selectedId = ref<string | null>(null)

const filtered = computed(() =>
  filterDemoItems(demoItems, {
    query: query.value,
    sort: sort.value,
    category: category.value,
  }),
)

function reset(): void {
  query.value = ''
  sort.value = 'recent'
  category.value = 'all'
}

function toggle(id: string): void {
  selectedId.value = selectedId.value === id ? null : id
}
</script>

<template>
  <div class="demo-scope demo-surface demo-gallery">
    <DemoFilterBar
      v-model:query="query"
      v-model:sort="sort"
      v-model:category="category"
      :categories="demoCategories"
      @reset="reset"
    />
    <p class="demo-gallery__meta" role="status">
      显示 {{ filtered.length }} / {{ demoItems.length }} 项
      <template v-if="query.trim()"> · 关键词“{{ query.trim() }}”</template>
      <template v-if="category !== 'all'"> · 分类“{{ category }}”</template>
    </p>
    <div v-if="filtered.length" class="demo-grid">
      <DemoMediaCard
        v-for="item in filtered"
        :key="item.id"
        :title="item.title"
        :subtitle="item.subtitle"
        :tone="item.tone"
        :badge="item.badge"
        :no-cover="item.noCover"
        :selected="selectedId === item.id"
        @toggle="toggle(item.id)"
      />
    </div>
    <p v-else class="demo-empty">
      没有符合条件的资源。调整关键词或分类，或点击“重置”。这个空态与场景“搜索与筛选”保持一致。
    </p>
  </div>
</template>
