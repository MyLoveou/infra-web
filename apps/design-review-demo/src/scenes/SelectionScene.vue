<script setup lang="ts">
import { ref } from 'vue'

import { demoItems, type DemoItem } from '../demoData'
import DemoBatchBar from '../previews/DemoBatchBar.vue'
import DemoButton from '../previews/DemoButton.vue'
import DemoDialog from '../previews/DemoDialog.vue'
import DemoMediaCard from '../previews/DemoMediaCard.vue'
import DemoShell from '../previews/DemoShell.vue'

const available = ref<DemoItem[]>([...demoItems])
const selected = ref<string[]>(['dune', 'harbor'])
const removed = ref<DemoItem[]>([])
const dialogOpen = ref(false)
const notice = ref('')

function toggle(id: string): void {
  selected.value = selected.value.includes(id)
    ? selected.value.filter((value) => value !== id)
    : [...selected.value, id]
  notice.value = ''
}

function clearSelection(): void {
  selected.value = []
  notice.value = ''
}

function openDialog(): void {
  if (selected.value.length) {
    dialogOpen.value = true
  }
}

function confirmRemove(): void {
  removed.value = available.value.filter((item) => selected.value.includes(item.id))
  available.value = available.value.filter((item) => !selected.value.includes(item.id))
  notice.value = `已将 ${removed.value.length} 项移入回收站（示例）。`
  selected.value = []
  dialogOpen.value = false
}

function cancelRemove(): void {
  dialogOpen.value = false
  notice.value = '已取消，选择保持不变。'
}

function undo(): void {
  if (!removed.value.length) {
    return
  }
  available.value = [...removed.value, ...available.value]
  removed.value = []
  notice.value = '已撤销移入回收站（示例）。'
}
</script>

<template>
  <div class="demo-scope demo-stage">
    <DemoShell active-nav="图片" active-section="合集">
      <template #main>
        <div class="demo-lib">
          <div class="demo-lib__head">
            <h3 class="demo-lib__title">城市散步</h3>
            <span class="demo-lib__meta">点击卡片多选，再打开批量操作</span>
          </div>
          <div v-if="available.length" class="demo-grid">
            <DemoMediaCard
              v-for="item in available"
              :key="item.id"
              :title="item.title"
              :subtitle="item.subtitle"
              :tone="item.tone"
              :badge="item.badge"
              :no-cover="item.noCover"
              :selected="selected.includes(item.id)"
              @toggle="toggle(item.id)"
            />
          </div>
          <div v-else class="demo-state">
            <span class="demo-state__glyph" aria-hidden="true">∅</span>
            <h4 class="demo-state__title">合集已空</h4>
            <p class="demo-state__desc">可以撤销刚才的批量操作来恢复示例资源。</p>
          </div>
          <div v-if="notice" class="demo-notice" role="status">
            <span>{{ notice }}</span>
            <DemoButton v-if="removed.length" variant="ghost" size="sm" @click="undo">
              撤销
            </DemoButton>
          </div>
          <p class="demo-gallery__caption">
            已选中 {{ selected.length }} 项；移入回收站会先弹出确认，确认后可以撤销。
          </p>
        </div>
      </template>
      <template #batch>
        <DemoBatchBar
          v-if="selected.length"
          :count="selected.length"
          @clear="clearSelection"
          @remove="openDialog"
        />
      </template>
    </DemoShell>
    <DemoDialog
      v-if="dialogOpen"
      title="移入回收站？"
      :description="`将把 ${selected.length} 个资源移入回收站，可在回收站中恢复。示例环境不会修改真实数据。`"
      confirm-label="移入回收站"
      danger
      @confirm="confirmRemove"
      @cancel="cancelRemove"
    />
  </div>
</template>
