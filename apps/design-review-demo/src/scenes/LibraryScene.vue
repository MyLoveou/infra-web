<script setup lang="ts">
import { computed, ref } from 'vue'

import { demoItems, itemMeta } from '../demoData'
import DemoInfoPanel from '../previews/DemoInfoPanel.vue'
import DemoMediaCard from '../previews/DemoMediaCard.vue'
import DemoShell from '../previews/DemoShell.vue'

const selectedId = ref<string | null>('dune')
const selected = computed(() => demoItems.find((item) => item.id === selectedId.value) ?? null)

const tagsByCategory: Record<string, string[]> = {
  插画: ['插画', '暖色', '场景'],
  摄影: ['摄影', '逆光', '户外'],
  设计: ['设计', '版式', '海报'],
}

const tags = computed(() => (selected.value ? (tagsByCategory[selected.value.category] ?? []) : []))

function toggle(id: string): void {
  selectedId.value = selectedId.value === id ? null : id
}
</script>

<template>
  <DemoShell active-nav="图片" active-section="资源库">
    <template #main>
      <div class="demo-lib">
        <div class="demo-lib__head">
          <h3 class="demo-lib__title">图片</h3>
          <span class="demo-lib__meta">共 {{ demoItems.length }} 项 · 示例数据</span>
        </div>
        <div class="demo-grid">
          <DemoMediaCard
            v-for="item in demoItems"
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
        <p class="demo-gallery__caption">
          点击卡片切换选中态；取消选择后，信息栏回到未选择状态。
        </p>
      </div>
    </template>
    <template #inspector>
      <DemoInfoPanel
        v-if="selected"
        :title="selected.title"
        :kind="selected.category"
        :meta="itemMeta(selected)"
        :tags="tags"
        description="示例数据，不读取真实资源库。信息栏会随选中卡片更新。"
      />
      <div v-else class="demo-info">
        <header class="demo-info__head">
          <p class="demo-info__kind">Inspector</p>
          <h4 class="demo-info__title">未选择资源</h4>
        </header>
        <div class="demo-info__body">
          <p class="demo-info__desc">点击任意卡片，在信息栏查看详情。</p>
        </div>
      </div>
    </template>
  </DemoShell>
</template>
