<script setup lang="ts">
import { computed, ref } from 'vue'

import { useDesignReview } from '@infra/design-review'

const { theme, viewport, motionMode, motionScale, reducedMotion } = useDesignReview()

const panelRef = ref<HTMLElement | null>(null)
const confirmRef = ref<HTMLElement | null>(null)
const barRef = ref<HTMLElement | null>(null)

const motionLabel = computed(() => {
  if (motionMode.value === 'reduce') {
    return '减少动态效果'
  }
  if (motionMode.value === 'slow') {
    return '慢放 2×'
  }
  return '正常 1×'
})

const motionNote = computed(() => {
  if (reducedMotion.value) {
    return '当前为“减少动态效果”：点击播放会直接呈现最终状态，循环动画停止。'
  }
  if (motionMode.value === 'slow') {
    return '当前为“慢放 2×”：下方样张的实际时长均为基础时长 × 2，方便观察收尾与缓动。'
  }
  return '当前为“正常 1×”。在顶部“动效”切换“慢放 2×”或“减少动态效果”可对照同一动效。'
})

const scaleLabel = computed(() =>
  reducedMotion.value ? '即时' : `×${motionScale.value}`,
)

const viewportLabel = computed(() =>
  viewport.value.fit ? '适应容器' : `${viewport.value.width}px`,
)

function play(
  element: HTMLElement | null,
  keyframes: Keyframe[],
  duration: number,
  easing: string,
): void {
  if (!element || typeof element.animate !== 'function') {
    return
  }
  element.getAnimations().forEach((animation) => animation.cancel())
  element.animate(keyframes, {
    duration: Math.max(1, Math.round(duration * motionScale.value)),
    easing,
    fill: 'both',
  })
}

function playPanel(): void {
  play(
    panelRef.value,
    [
      { opacity: 0, transform: 'translateY(16px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    260,
    'cubic-bezier(0.22, 1, 0.36, 1)',
  )
}

function playConfirm(): void {
  play(
    confirmRef.value,
    [
      { opacity: 0, transform: 'scale(0.8)' },
      { opacity: 1, transform: 'scale(1)' },
    ],
    180,
    'cubic-bezier(0.34, 1.4, 0.64, 1)',
  )
}

function playBar(): void {
  play(
    barRef.value,
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    420,
    'cubic-bezier(0.2, 0.8, 0.2, 1)',
  )
}
</script>

<template>
  <div
    class="demo-scope demo-surface demo-page"
    :data-review-theme="theme?.id"
    :data-review-color-scheme="theme?.mode"
    :data-review-motion="motionMode"
    :data-review-reduced-motion="reducedMotion ? 'true' : 'false'"
  >
    <header class="demo-page__head">
      <p class="demo-page__kicker">MOTION / REVIEW</p>
      <h2 class="demo-page__title">动效拆解</h2>
      <p class="demo-page__lead">
        把可以观察的动效单独放在一起，方便在“正常 / 慢放 / 减少动态效果”之间对照。这里是示例动效数值，不是
        infra 的默认规范；真实项目应写明自己的时长、缓动和停止条件。
      </p>
    </header>

    <div class="demo-context">
      <span class="demo-context__item">动效模式：<strong>{{ motionLabel }}</strong></span>
      <span class="demo-context__item">当前倍率：<strong>{{ scaleLabel }}</strong></span>
      <span class="demo-context__item">主题：<strong>{{ theme?.label ?? '未提供' }}</strong></span>
      <span class="demo-context__item">视口：<strong>{{ viewportLabel }}</strong></span>
    </div>

    <p class="demo-callout">{{ motionNote }}</p>

    <div class="demo-motion-grid">
      <section class="demo-panel demo-motion-card">
        <header class="demo-motion-card__head">
          <h3 class="demo-panel__title">面板进入</h3>
          <span class="demo-code demo-motion-card__token">260ms · 缓出</span>
        </header>
        <p class="demo-panel__meta">从下方 16px 升起并淡入；只改变位移与透明度，不做弹性回弹。</p>
        <div class="demo-motion-stage">
          <div ref="panelRef" class="demo-motion-panel">示例面板</div>
        </div>
        <div class="demo-gallery__row">
          <button type="button" class="demo-btn" data-variant="secondary" data-size="sm" @click="playPanel">
            播放
          </button>
          <span class="demo-motion-card__easing">cubic-bezier(0.22, 1, 0.36, 1)</span>
        </div>
        <p class="demo-motion-card__note">减少动态效果：直接呈现最终状态。</p>
      </section>

      <section class="demo-panel demo-motion-card">
        <header class="demo-motion-card__head">
          <h3 class="demo-panel__title">选中确认</h3>
          <span class="demo-code demo-motion-card__token">180ms · 轻微回弹</span>
        </header>
        <p class="demo-panel__meta">对勾从 0.8 放大到 1 并淡入；回弹只作用在缩放上，颜色不跟着弹。</p>
        <div class="demo-motion-stage">
          <span ref="confirmRef" class="demo-motion-confirm" aria-hidden="true">✓</span>
        </div>
        <div class="demo-gallery__row">
          <button type="button" class="demo-btn" data-variant="secondary" data-size="sm" @click="playConfirm">
            播放
          </button>
          <span class="demo-motion-card__easing">cubic-bezier(0.34, 1.4, 0.64, 1)</span>
        </div>
        <p class="demo-motion-card__note">减少动态效果：直接呈现最终状态。</p>
      </section>

      <section class="demo-panel demo-motion-card">
        <header class="demo-motion-card__head">
          <h3 class="demo-panel__title">进度推进</h3>
          <span class="demo-code demo-motion-card__token">420ms · 缓入缓出</span>
        </header>
        <p class="demo-panel__meta">进度从左向右推进，只改变填充比例；不用宽度动画制造重排。</p>
        <div class="demo-motion-stage">
          <div class="demo-motion-bar"><div ref="barRef" class="demo-motion-bar__fill" /></div>
        </div>
        <div class="demo-gallery__row">
          <button type="button" class="demo-btn" data-variant="secondary" data-size="sm" @click="playBar">
            播放
          </button>
          <span class="demo-motion-card__easing">cubic-bezier(0.2, 0.8, 0.2, 1)</span>
        </div>
        <p class="demo-motion-card__note">减少动态效果：直接呈现最终状态。</p>
      </section>

      <section class="demo-panel demo-motion-card">
        <header class="demo-motion-card__head">
          <h3 class="demo-panel__title">加载循环</h3>
          <span class="demo-code demo-motion-card__token">700ms · 线性循环</span>
        </header>
        <p class="demo-panel__meta">加载指示持续循环；慢放时周期变长，减少动态效果时停止循环。</p>
        <div class="demo-motion-stage">
          <span class="demo-motion-spinner" aria-hidden="true" />
        </div>
        <p class="demo-motion-card__note">
          同一份 <span class="demo-code">--review-motion-scale</span> 控制过渡与循环；不需要业务组件自己读取审查台状态。
        </p>
      </section>
    </div>

    <section class="demo-panel">
      <h3 class="demo-panel__title">拆解原则</h3>
      <ul class="demo-motion-list">
        <li>先写清什么在动：位置、缩放、透明度、进度；一次只让一件事成为主角。</li>
        <li>时长与缓动写在规范里；慢放只放大时间，不改变位移和终点。</li>
        <li>减少动态效果优先于慢放：不播放位移动画、不保留循环。</li>
        <li>颜色、文字和布局尺寸不做弹簧；回弹只用于确认类的小范围缩放。</li>
      </ul>
    </section>
  </div>
</template>
