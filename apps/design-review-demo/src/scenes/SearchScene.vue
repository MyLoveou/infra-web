<script setup lang="ts">
import { computed, ref } from 'vue'

import { demoCategories, demoItems, filterDemoItems } from '../demoData'
import DemoButton from '../previews/DemoButton.vue'
import DemoFilterBar from '../previews/DemoFilterBar.vue'
import DemoMediaCard from '../previews/DemoMediaCard.vue'
import DemoShell from '../previews/DemoShell.vue'

const props = withDefaults(
  defineProps<{
    initialQuery?: string
    initialSort?: string
    initialCategory?: string
  }>(),
  { initialQuery: '', initialSort: 'recent', initialCategory: 'all' },
)

const query = ref(props.initialQuery)
const sort = ref(props.initialSort)
const category = ref(props.initialCategory)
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
  <DemoShell active-nav="图片" active-section="搜索">
    <template #main>
      <div class="demo-lib">
        <div class="demo-lib__head">
          <h3 class="demo-lib__title">搜索与筛选</h3>
          <span class="demo-lib__meta">搜索 + 分类 + 排序（组合条件）</span>
        </div>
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
        <div v-else class="demo-state">
          <span class="demo-state__glyph" aria-hidden="true">∅</span>
          <h4 class="demo-state__title">没有匹配的资源</h4>
          <p class="demo-state__desc">试试更短的关键词，或清除分类与排序条件。</p>
          <div class="demo-state__actions">
            <DemoButton variant="secondary" @click="reset">清除全部条件</DemoButton>
          </div>
        </div>
        <p class="demo-gallery__caption">
          任意组合关键词、分类与排序；输入不存在的关键词可查看无匹配状态。
        </p>
      </div>
    </template>
  </DemoShell>
</template>
