/**
 * vClickOutside：点击元素外部时触发回调。
 */
import type { Directive } from 'vue'

type ClickOutsideHandler = (event: PointerEvent) => void

interface ClickOutsideState {
  handler: ClickOutsideHandler
  value: ClickOutsideHandler
}

const states = new WeakMap<HTMLElement, ClickOutsideState>()

export const vClickOutside: Directive<HTMLElement, ClickOutsideHandler> = {
  mounted(element, binding) {
    const state: ClickOutsideState = {
      value: binding.value,
      handler(event) {
        if (!element.contains(event.target as Node)) state.value(event)
      },
    }
    states.set(element, state)
    document.addEventListener('pointerdown', state.handler, true)
  },
  updated(element, binding) {
    const state = states.get(element)
    if (state) state.value = binding.value
  },
  unmounted(element) {
    const state = states.get(element)
    if (!state) return
    document.removeEventListener('pointerdown', state.handler, true)
    states.delete(element)
  },
}
