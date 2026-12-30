<script setup lang="ts">
import { ref } from 'vue'

import DemoToast from './DemoToast.vue'

const actionMessage = ref('')

function onAction(label: string): void {
  actionMessage.value = `点击了“${label}”；真实项目在此恢复资源或重试请求（示例无副作用）。`
}
</script>

<template>
  <div class="demo-scope demo-surface demo-gallery">
    <div class="demo-toast-stack">
      <DemoToast
        kind="info"
        message="已将 3 个资源移入回收站。"
        action-label="撤销"
        @action="onAction('撤销')"
      />
      <DemoToast kind="success" message="元数据已更新：沙丘与风声。" />
      <DemoToast
        kind="error"
        message="加载失败：无法连接到本地服务。"
        action-label="重试"
        @action="onAction('重试')"
      />
    </div>
    <p v-if="actionMessage" class="demo-gallery__caption" role="status">{{ actionMessage }}</p>
    <p class="demo-gallery__caption">
      这是“反馈提示”的草案示例，尚未关联到场景；成功与错误不依赖颜色单独表达。
    </p>
  </div>
</template>
