import type { Component } from 'vue'
import { markRaw, toRaw } from 'vue'

/**
 * Catalog 由业务项目提供，可能被响应式容器持有。
 * 传给 Vue 的组件对象必须是原始对象，否则会出现
 * "received a Component that was made a reactive object" 警告。
 */
export function rawComponent(component: Component): Component {
  return markRaw(toRaw(component) as Component)
}
