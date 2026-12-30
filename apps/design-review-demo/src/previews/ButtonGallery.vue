<script setup lang="ts">
import DemoButton from './DemoButton.vue'
</script>

<template>
  <div class="demo-scope demo-surface demo-gallery">
    <div class="demo-gallery__block">
      <p class="demo-gallery__label">变体</p>
      <div class="demo-gallery__row">
        <DemoButton variant="primary">上传资源</DemoButton>
        <DemoButton variant="secondary">选择文件</DemoButton>
        <DemoButton variant="ghost">稍后再说</DemoButton>
        <DemoButton variant="danger">移入回收站</DemoButton>
      </div>
    </div>
    <div class="demo-gallery__block">
      <p class="demo-gallery__label">尺寸</p>
      <div class="demo-gallery__row">
        <DemoButton variant="primary">默认尺寸</DemoButton>
        <DemoButton variant="primary" size="sm">小尺寸</DemoButton>
        <DemoButton variant="secondary" size="sm">小尺寸次按钮</DemoButton>
      </div>
    </div>
    <div class="demo-gallery__block">
      <p class="demo-gallery__label">状态</p>
      <div class="demo-gallery__row">
        <DemoButton variant="primary" loading>正在上传</DemoButton>
        <DemoButton variant="secondary" disabled>不可用</DemoButton>
        <DemoButton variant="danger" disabled>移入回收站</DemoButton>
      </div>
      <p class="demo-gallery__caption">
        悬停、聚焦与按下可直接在预览中体验；“减少动态效果”会停用过渡与加载旋转。
      </p>
    </div>
    <div class="demo-gallery__block">
      <p class="demo-gallery__label">窄屏与长文案</p>
      <div class="demo-gallery__row">
        <DemoButton variant="primary">将 24 个文件加入“城市散步”合集</DemoButton>
        <DemoButton variant="secondary">取消</DemoButton>
      </div>
    </div>
  </div>
</template>
