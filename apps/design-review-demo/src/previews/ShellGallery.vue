<script setup lang="ts">
import DemoShell from './DemoShell.vue'
</script>

<template>
  <DemoShell>
    <template #main>
      <div class="demo-lib">
        <div class="demo-lib__head">
          <h3 class="demo-lib__title">图片</h3>
          <span class="demo-lib__meta">三栏壳层示例 · 切换视口观察折叠</span>
        </div>
        <div class="demo-skeleton" aria-hidden="true">
          <div v-for="index in 4" :key="index" class="demo-skeleton__card" />
        </div>
      </div>
    </template>
    <template #inspector>
      <p class="demo-info__kind">Inspector</p>
      <h4 class="demo-info__title">信息栏</h4>
      <p class="demo-info__desc">
        资源详情、关联与 AI 页签在真实项目中由信息栏组件提供；窄容器下移到主区下方。
      </p>
      <div class="demo-skeleton" aria-hidden="true">
        <div class="demo-skeleton__card demo-skeleton__card--inspector" />
      </div>
    </template>
  </DemoShell>
</template>
