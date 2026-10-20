/**
 * 全局 Toast 队列，配合 AppToastHost 使用。
 *
 * 模块级单例：任意组件调用 showToast / useToast，宿主组件统一渲染。
 */
import { readonly, ref, type DeepReadonly, type Ref } from 'vue'

export type ToastKind = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  text: string
  kind: ToastKind
  duration: number
}

const items = ref<ToastItem[]>([])
const timers = new Map<number, ReturnType<typeof setTimeout>>()
let seed = 0

export function showToast(
  text: string,
  kind: ToastKind = 'info',
  duration = 2800,
): number {
  const id = ++seed
  items.value.push({ id, text, kind, duration })
  if (duration > 0) {
    timers.set(
      id,
      setTimeout(() => {
        removeToast(id)
      }, duration),
    )
  }
  return id
}

export function removeToast(id: number): void {
  const timer = timers.get(id)
  if (timer !== undefined) {
    clearTimeout(timer)
    timers.delete(id)
  }
  items.value = items.value.filter((item) => item.id !== id)
}

export interface UseToastResult {
  toasts: DeepReadonly<Ref<ToastItem[]>>
  show: typeof showToast
  remove: typeof removeToast
  success: (text: string, duration?: number) => number
  error: (text: string, duration?: number) => number
  info: (text: string, duration?: number) => number
}

export function useToast(): UseToastResult {
  return {
    toasts: readonly(items) as DeepReadonly<Ref<ToastItem[]>>,
    show: showToast,
    remove: removeToast,
    success: (text, duration) => showToast(text, 'success', duration),
    error: (text, duration) => showToast(text, 'error', duration),
    info: (text, duration) => showToast(text, 'info', duration),
  }
}
