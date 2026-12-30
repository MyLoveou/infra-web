<script setup lang="ts">
import { ref } from 'vue'

import DemoButton from '../previews/DemoButton.vue'
import DemoShell from '../previews/DemoShell.vue'

const props = defineProps<{
  mode: 'loading' | 'empty' | 'error'
}>()

const note = ref('')
</script>

<template>
  <DemoShell active-nav="图片" active-section="资源库">
    <template #main>
      <div class="demo-lib">
        <div class="demo-lib__head">
          <h3 class="demo-lib__title">图片</h3>
          <span class="demo-lib__meta">共 6 项 · 示例数据</span>
        </div>

        <template v-if="props.mode === 'loading'">
          <p class="demo-gallery__meta" role="status">正在加载图片…</p>
          <div class="demo-skeleton" aria-hidden="true">
            <div v-for="index in 6" :key="index" class="demo-skeleton__card" />
          </div>
          <p class="demo-gallery__caption">
            加载中保留壳层、导航与标题，避免整页跳动。
          </p>
        </template>

        <div v-else-if="props.mode === 'empty'" class="demo-state">
          <span class="demo-state__glyph" aria-hidden="true">＋</span>
          <h4 class="demo-state__title">图片库还是空的</h4>
          <p class="demo-state__desc">导入本地图片后，会按添加时间显示在这里。</p>
          <div class="demo-state__actions">
            <DemoButton variant="primary" @click="note = '示例：真实项目在这里打开导入流程。'">
              导入图片
            </DemoButton>
            <DemoButton
              variant="secondary"
              @click="note = '示例：支持 JPG、PNG、WebP、HEIC 等常见格式。'"
            >
              查看支持格式
            </DemoButton>
          </div>
          <p v-if="note" class="demo-state__note" role="status">{{ note }}</p>
        </div>

        <div v-else class="demo-state">
          <span class="demo-state__glyph" aria-hidden="true">!</span>
          <h4 class="demo-state__title">图片加载失败</h4>
          <p class="demo-state__desc">
            无法连接到本地服务（示例）。请确认服务已启动，然后重试。
          </p>
          <div class="demo-state__actions">
            <DemoButton
              variant="primary"
              @click="note = '示例：已记录“重新加载”，未发起真实请求。'"
            >
              重新加载
            </DemoButton>
            <DemoButton
              variant="ghost"
              @click="note = '示例：诊断信息面板由业务项目提供，审查台不读取日志。'"
            >
              查看诊断信息
            </DemoButton>
          </div>
          <p v-if="note" class="demo-state__note" role="status">{{ note }}</p>
        </div>
      </div>
    </template>
  </DemoShell>
</template>
