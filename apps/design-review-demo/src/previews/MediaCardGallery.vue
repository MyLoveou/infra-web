<script setup lang="ts">
import { ref } from 'vue'

import { demoItems } from '../demoData'
import DemoMediaCard from './DemoMediaCard.vue'

const selectedId = ref<string | null>('dune')

function toggle(id: string): void {
  selectedId.value = selectedId.value === id ? null : id
}
</script>

<template>
  <div class="demo-scope demo-surface demo-gallery">
    <div class="demo-grid">
      <DemoMediaCard
        v-for="item in demoItems.slice(0, 4)"
        :key="item.id"
        :title="item.title"
        :subtitle="item.subtitle"
        :tone="item.tone"
        :badge="item.badge"
        :selected="selectedId === item.id"
        @toggle="toggle(item.id)"
      />
    </div>
    <div class="demo-gallery__block">
      <p class="demo-gallery__label">边界：无封面</p>
      <div class="demo-grid">
        <DemoMediaCard
          title="未命名草稿"
          subtitle="插画 · 1.2 MB"
          no-cover
          :selected="selectedId === 'sketch'"
          @toggle="toggle('sketch')"
        />
      </div>
    </div>
    <p class="demo-gallery__caption">
      点击卡片切换选中态；宽高比、两行标题与无封面占位在窄屏下保持不跳动。
    </p>
  </div>
</template>
