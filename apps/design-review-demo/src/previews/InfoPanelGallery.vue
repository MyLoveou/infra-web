<script setup lang="ts">
import DemoInfoPanel from './DemoInfoPanel.vue'
</script>

<template>
  <div class="demo-scope demo-surface demo-gallery">
    <div class="demo-info-wrap">
      <DemoInfoPanel
        title="沙丘与风声"
        kind="插画"
        :meta="[
          { label: '尺寸', value: '3840 × 2160' },
          { label: '大小', value: '4.2 MB' },
          { label: '来源', value: '本地导入' },
          { label: '添加时间', value: '2026-12-28 21:40' },
        ]"
        :tags="['海面', '逆光', '暖色', '胶片感']"
        description="傍晚的海面，光线从画面右侧进入。"
      />
    </div>
    <p class="demo-gallery__caption">
      切换“详情 / 关联 / AI”页签查看信息栏的内容分层；页签只切换本面板，不影响主区。
    </p>
  </div>
</template>
