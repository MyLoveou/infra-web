<script setup lang="ts">
import { ref } from 'vue'

import DemoBatchBar from './DemoBatchBar.vue'
import DemoButton from './DemoButton.vue'

const count = ref(3)
const message = ref('')

function clear(): void {
  count.value = 0
  message.value = '已取消选择。未选择资源时，批量操作条不显示。'
}

function remove(): void {
  if (!count.value) {
    return
  }
  message.value = `已将 ${count.value} 项移入回收站（示例，不修改真实数据）。`
  count.value = 0
}

function restore(): void {
  count.value = 3
  message.value = '已恢复 3 项示例选择。'
}
</script>

<template>
  <div class="demo-scope demo-surface demo-gallery">
    <div class="demo-batch-demo">
      <DemoBatchBar
        v-if="count"
        :count="count"
        @clear="clear"
        @remove="remove"
      />
      <p v-else class="demo-empty">未选择资源时，批量操作条不显示。</p>
    </div>
    <p v-if="message" class="demo-gallery__caption" role="status">{{ message }}</p>
    <div class="demo-gallery__row">
      <DemoButton variant="secondary" size="sm" :disabled="count === 3" @click="restore">
        恢复 3 项选择（演示）
      </DemoButton>
    </div>
  </div>
</template>
