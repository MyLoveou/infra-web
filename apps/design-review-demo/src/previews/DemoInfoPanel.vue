<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    title: string
    kind?: string
    meta?: Array<{ label: string; value: string }>
    tags?: string[]
    description?: string
  }>(),
  { kind: '资源', meta: () => [], tags: () => [], description: '' },
)

const tabs = [
  { id: 'detail', label: '详情' },
  { id: 'related', label: '关联' },
  { id: 'ai', label: 'AI' },
] as const

type TabId = (typeof tabs)[number]['id']
const activeTab = ref<TabId>('detail')
</script>

<template>
  <section class="demo-info" aria-label="信息栏示例">
    <header class="demo-info__head">
      <p class="demo-info__kind">{{ kind }}</p>
      <h4 class="demo-info__title">{{ title }}</h4>
    </header>
    <div class="demo-info__tabs" role="tablist" aria-label="信息栏页签">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        class="demo-info__tab"
        :aria-selected="activeTab === tab.id"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>
    <div class="demo-info__body" role="tabpanel">
      <template v-if="activeTab === 'detail'">
        <div v-for="row in meta" :key="row.label" class="demo-info__row">
          <span class="demo-info__label">{{ row.label }}</span>
          <span class="demo-info__value">{{ row.value }}</span>
        </div>
        <p v-if="description" class="demo-info__desc">{{ description }}</p>
        <div v-if="tags?.length" class="demo-info__tags">
          <span v-for="tag in tags" :key="tag" class="demo-tag">{{ tag }}</span>
        </div>
        <p v-if="!meta?.length && !description && !tags?.length" class="demo-info__desc">
          这个资源还没有登记详情。
        </p>
      </template>
      <template v-else-if="activeTab === 'related'">
        <ul class="demo-info__list">
          <li><span class="demo-info__dot" aria-hidden="true" />合集：城市散步</li>
          <li><span class="demo-info__dot" aria-hidden="true" />同系列：海边清晨</li>
          <li><span class="demo-info__dot" aria-hidden="true" />来源：示例图库（演示）</li>
        </ul>
      </template>
      <template v-else>
        <div class="demo-info__tags">
          <span class="demo-tag">海面</span>
          <span class="demo-tag">逆光</span>
          <span class="demo-tag">暖色</span>
          <span class="demo-tag">胶片感</span>
        </div>
        <p class="demo-info__desc">AI 标签为示例数据，不代表真实模型结果。</p>
      </template>
    </div>
  </section>
</template>
