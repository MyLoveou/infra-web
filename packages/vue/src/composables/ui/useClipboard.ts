/**
 * 复制到剪贴板，并在可选时间后自动重置 copied 状态。
 */
import { onScopeDispose, ref, type Ref } from 'vue'

import { copyText } from '../../core/dom'

export interface UseClipboardOptions {
  resetAfter?: number
}

export interface UseClipboardResult {
  copied: Ref<boolean>
  error: Ref<unknown>
  copy: (text: string) => Promise<boolean>
}

export function useClipboard(options: UseClipboardOptions = {}): UseClipboardResult {
  const copied = ref(false)
  const error = ref<unknown>(null)
  let timer: ReturnType<typeof setTimeout> | undefined

  function clearTimer(): void {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  async function copy(text: string): Promise<boolean> {
    clearTimer()
    try {
      await copyText(text)
      copied.value = true
      error.value = null
      if (options.resetAfter !== undefined && options.resetAfter > 0) {
        timer = setTimeout(() => {
          copied.value = false
          timer = undefined
        }, options.resetAfter)
      }
      return true
    } catch (cause) {
      copied.value = false
      error.value = cause
      return false
    }
  }

  onScopeDispose(clearTimer)

  return { copied, error, copy }
}
