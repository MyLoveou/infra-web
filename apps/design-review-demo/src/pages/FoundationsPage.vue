<script setup lang="ts">
import { DesignReviewPreview, useDesignReview } from '@infra/design-review'

import ShellGallery from '../previews/ShellGallery.vue'

const { theme, viewport, reducedMotion, openComponent, openScenario } = useDesignReview()

const swatches = [
  { label: '页面背景', token: '--demo-bg' },
  { label: '表面', token: '--demo-surface' },
  { label: '主操作', token: '--demo-primary' },
  { label: '危险操作', token: '--demo-danger' },
  { label: '正文', token: '--demo-text' },
  { label: '次要文字', token: '--demo-muted' },
]

const typeScale = [
  { label: '页面标题', size: '20px', weight: 700, lineHeight: '1.3', sample: '图片库' },
  { label: '区块标题', size: '15px', weight: 650, lineHeight: '1.4', sample: '最近添加' },
  { label: '正文', size: '13px', weight: 400, lineHeight: '1.5', sample: '卡片标题与主要操作。' },
  { label: '辅助说明', size: '11px', weight: 400, lineHeight: '1.5', sample: '上传时间、大小与来源。' },
]

const radii = [
  { label: '小控件', value: '7px' },
  { label: '卡片', value: '10px' },
  { label: '弹窗', value: '16px' },
]
</script>

<template>
  <div
    class="demo-scope demo-surface demo-page"
    :data-review-theme="theme?.id"
    :data-review-color-scheme="theme?.mode"
    :data-review-reduced-motion="reducedMotion ? 'true' : 'false'"
  >
    <header class="demo-page__head">
      <p class="demo-page__kicker">FOUNDATIONS</p>
      <h2 class="demo-page__title">设计基础</h2>
      <p class="demo-page__lead">
        这是示例项目自己提供的令牌与壳层说明，不是 infra 内置的设计系统。它们由顶部工具栏的主题、视口与减少动态效果驱动；接入项目应替换成自己的规范。
      </p>
    </header>

    <div class="demo-context">
      <span class="demo-context__item">主题：<strong>{{ theme?.label ?? '未提供' }}</strong></span>
      <span class="demo-context__item">
        视口：<strong>{{ viewport.fit ? '适应容器' : `${viewport.width}px` }}</strong>
      </span>
      <span class="demo-context__item">
        减少动态效果：<strong>{{ reducedMotion ? '开' : '关' }}</strong>
      </span>
      <button type="button" class="demo-text-link" @click="openComponent('demo-button')">
        查看“按钮”组件规范
      </button>
      <button type="button" class="demo-text-link" @click="openScenario('image-library')">
        查看“图片库浏览”场景
      </button>
    </div>

    <div
      class="demo-page__frame"
      :style="{ maxWidth: viewport.fit ? 'none' : `${viewport.width}px` }"
    >
      <div class="demo-foundations__grid">
        <section class="demo-panel">
          <h3 class="demo-panel__title">色彩</h3>
          <p class="demo-panel__meta">
            示例令牌，不是 infra 的默认值；切换顶部主题后核对两种模式下的对比度。
          </p>
          <div class="demo-swatches">
            <div v-for="swatch in swatches" :key="swatch.token" class="demo-swatch">
              <span
                class="demo-swatch__chip"
                :style="{ background: `var(${swatch.token})` }"
                aria-hidden="true"
              />
              <span class="demo-swatch__label">{{ swatch.label }}</span>
              <span class="demo-code demo-swatch__token">{{ swatch.token }}</span>
            </div>
          </div>
        </section>

        <section class="demo-panel">
          <h3 class="demo-panel__title">字体与层级</h3>
          <p class="demo-panel__meta">字号只承担层级，不靠颜色制造重点。</p>
          <div class="demo-type-scale">
            <div v-for="row in typeScale" :key="row.label" class="demo-type-row">
              <span class="demo-type-row__label">{{ row.label }}</span>
              <span
                class="demo-type-row__sample"
                :style="{
                  fontSize: row.size,
                  fontWeight: row.weight,
                  lineHeight: row.lineHeight,
                }"
              >
                {{ row.sample }}
              </span>
              <span class="demo-code demo-type-row__value">{{ row.size }} / {{ row.weight }}</span>
            </div>
          </div>
        </section>

        <section class="demo-panel">
          <h3 class="demo-panel__title">圆角与阴影</h3>
          <p class="demo-panel__meta">圆角随容器层级增大；阴影只用于浮层，不用于普通卡片堆叠。</p>
          <div class="demo-shapes">
            <div v-for="radius in radii" :key="radius.label" class="demo-shape">
              <span class="demo-shape__sample" :style="{ borderRadius: radius.value }" />
              <span class="demo-shape__label">{{ radius.label }}</span>
              <span class="demo-code">{{ radius.value }}</span>
            </div>
            <div class="demo-shape">
              <span class="demo-shape__sample demo-shape__sample--shadow" />
              <span class="demo-shape__label">卡片阴影</span>
              <span class="demo-code">--demo-shadow</span>
            </div>
            <div class="demo-shape">
              <span class="demo-shape__sample demo-shape__sample--pop" />
              <span class="demo-shape__label">浮层阴影</span>
              <span class="demo-code">--demo-shadow-pop</span>
            </div>
          </div>
        </section>

        <section class="demo-panel">
          <h3 class="demo-panel__title">动效</h3>
          <p class="demo-panel__meta">
            快速 120ms · 过渡 180ms · 强调 320ms。顶部“动效”可切换正常 1× / 慢放 2× / 减少动态效果；更多样张见“动效拆解”页面。
          </p>
          <div class="demo-motion-demo" aria-hidden="true">
            <span class="demo-motion-demo__dot" />
          </div>
          <p class="demo-panel__meta">
            动效只用于确认状态变化（选中、展开、加载），不做装饰性循环。
          </p>
        </section>
      </div>

      <section class="demo-panel">
        <h3 class="demo-panel__title">壳层示例</h3>
        <p class="demo-panel__meta">
          复用审查台的预览容器展示示例壳层；在 1440 / 834 / 390 之间切换，观察侧栏隐藏与信息栏下移。
        </p>
        <DesignReviewPreview
          :component="ShellGallery"
          title="三栏壳层"
          description="顶部栏 + 侧栏 + 主区 + 信息栏；容器查询驱动折叠，不依赖窗口宽度。"
        />
      </section>
    </div>

    <p class="demo-callout">
      边界：这些令牌、色板、壳层与文字都属于示例 demo，不属于 <span class="demo-code">@infra/design-review</span>。套件只提供审查台机制；接入项目用自己的页面和 catalog 记录真实规范。
    </p>
  </div>
</template>
