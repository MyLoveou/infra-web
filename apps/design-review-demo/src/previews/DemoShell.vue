<script setup lang="ts">
withDefaults(
  defineProps<{
    productName?: string
    nav?: string[]
    activeNav?: string
    sections?: string[]
    activeSection?: string
  }>(),
  {
    productName: '示例资料库',
    nav: () => ['图片', '视频', '音频', '文档'],
    activeNav: '图片',
    sections: () => ['资源库', '合集', '搜索', '回收站'],
    activeSection: '资源库',
  },
)
</script>

<template>
  <div class="demo-shell demo-scope demo-surface">
    <header class="demo-shell__top">
      <div class="demo-shell__brand">
        <span class="demo-shell__logo" aria-hidden="true">S</span>
        <span>{{ productName }}</span>
        <span class="demo-shell__badge">示例</span>
      </div>
      <nav class="demo-shell__topnav" aria-label="资源类型示例">
        <button
          v-for="item in nav"
          :key="item"
          type="button"
          :class="{ 'is-active': item === activeNav }"
          :aria-current="item === activeNav ? 'page' : undefined"
        >
          {{ item }}
        </button>
      </nav>
      <span class="demo-shell__topmeta">Demo data</span>
    </header>
    <div class="demo-shell__body">
      <aside class="demo-shell__sidebar">
        <p class="demo-shell__side-title">工作区</p>
        <button
          v-for="item in sections"
          :key="item"
          type="button"
          :class="{ 'is-active': item === activeSection }"
          :aria-current="item === activeSection ? 'page' : undefined"
        >
          {{ item }}
        </button>
      </aside>
      <main class="demo-shell__main">
        <slot name="main" />
      </main>
      <aside v-if="$slots.inspector" class="demo-shell__inspector">
        <slot name="inspector" />
      </aside>
    </div>
    <slot name="batch" />
  </div>
</template>
