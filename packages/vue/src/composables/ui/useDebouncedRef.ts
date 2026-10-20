/**
 * 对一个 ref 的值做防抖，返回只读的防抖结果。
 */
import { isRef, onScopeDispose, readonly, ref, watch, type Ref } from 'vue'

export function useDebouncedRef<T>(
  source: Ref<T> | T,
  delay = 300,
): Readonly<Ref<T>> {
  const input: Ref<T> = isRef(source) ? source : (ref(source) as Ref<T>)
  const debounced = ref(input.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(input, (value) => {
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(() => {
      timer = undefined
      debounced.value = value
    }, delay)
  })

  onScopeDispose(() => {
    if (timer !== undefined) clearTimeout(timer)
  })

  return readonly(debounced) as Readonly<Ref<T>>
}
