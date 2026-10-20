/**
 * @infra/vue 公共入口。
 *
 * 分层：
 * - core：与 Vue 无关的 HTTP / storage / async / url / format / theme / utils
 * - composables：Vue 组合式函数（数据、UI、路由）
 * - components：通用 Vue 组件
 * - directives：通用指令
 */
export * from './core'
export * from './composables'
export * from './components'
export { vClickOutside } from './directives/clickOutside'
export { components, install } from './plugin'

import { install } from './plugin'

export default { install }
