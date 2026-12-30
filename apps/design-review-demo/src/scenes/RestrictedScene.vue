<script setup lang="ts">
import DemoButton from '../previews/DemoButton.vue'
import DemoShell from '../previews/DemoShell.vue'

const sections = ['资源库', '合集', '隐私库', '回收站']
</script>

<template>
  <DemoShell active-nav="图片" active-section="隐私库" :sections="sections">
    <template #main>
      <div class="demo-lock">
        <span class="demo-state__glyph" aria-hidden="true">!</span>
        <h3 class="demo-state__title">当前账户无权查看此资料库</h3>
        <p class="demo-state__desc">
          需要管理员授权后才能访问。这里展示权限受限状态，不模拟真实鉴权。
        </p>
        <div class="demo-state__actions">
          <DemoButton variant="primary" disabled>申请访问权限</DemoButton>
        </div>
        <p class="demo-gallery__caption">
          禁用操作配合原因说明；不会向任何服务发送请求。
        </p>
      </div>
    </template>
  </DemoShell>
</template>
