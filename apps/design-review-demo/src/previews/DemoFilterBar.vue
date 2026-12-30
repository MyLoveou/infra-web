<script setup lang="ts">
import { computed } from 'vue'

import DemoButton from './DemoButton.vue'
import DemoInput from './DemoInput.vue'

const props = withDefaults(
  defineProps<{
    categories?: string[]
  }>(),
  { categories: () => ['插画', '摄影', '设计'] },
)

const query = defineModel<string>('query', { default: '' })
const sort = defineModel<string>('sort', { default: 'recent' })
const category = defineModel<string>('category', { default: 'all' })

const options = computed(() => [
  { value: 'all', label: '全部' },
  ...props.categories.map((value) => ({ value, label: value })),
])

const active = computed(
  () => query.value.trim() !== '' || sort.value !== 'recent' || category.value !== 'all',
)

function reset(): void {
  query.value = ''
  sort.value = 'recent'
  category.value = 'all'
}
</script>

<template>
  <form class="demo-filterbar" @submit.prevent>
    <DemoInput
      v-model="query"
      class="demo-filterbar__search"
      label="搜索"
      type="search"
      placeholder="标题、标签或来源"
    />
    <label class="demo-filterbar__group">
      <span>排序</span>
      <select v-model="sort" class="demo-select">
        <option value="recent">最近添加</option>
        <option value="name">名称 A–Z</option>
        <option value="size">文件大小</option>
      </select>
    </label>
    <div class="demo-filterbar__group">
      <span>分类</span>
      <div class="demo-filterbar__chips" role="group" aria-label="分类">
        <button
          v-for="option in options"
          :key="option.value"
          type="button"
          class="demo-chip"
          :aria-pressed="category === option.value"
          @click="category = option.value"
        >
          {{ option.label }}
        </button>
      </div>
    </div>
    <DemoButton variant="ghost" size="sm" :disabled="!active" @click="reset">重置</DemoButton>
  </form>
</template>
