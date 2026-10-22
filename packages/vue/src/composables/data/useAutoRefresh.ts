/**
 * 通用轮询：组件挂载后按间隔执行 poll，支持暂停与卸载清理。
 *
 * 同一时间只允许一个 poll 在跑，避免慢请求造成堆积。
 */
import { onMounted, onUnmounted, watch, type Ref } from 'vue'

export interface UseAutoRefreshOptions {
  interval?: number
  immediate?: boolean
  paused?: Ref<boolean>
  onError?: (error: unknown) => void
}

export interface UseAutoRefreshResult {
  run: () => Promise<void>
  start: () => void
  stop: () => void
}

export function useAutoRefresh(
  poll: () => Promise<void>,
  options: UseAutoRefreshOptions = {},
): UseAutoRefreshResult {
  const interval = options.interval ?? 30000
  let timer: ReturnType<typeof setInterval> | undefined
  let running = false

  async function run(): Promise<void> {
    if (options.paused?.value || running) return
    running = true
    try {
      await poll()
    } catch (error) {
      options.onError?.(error)
    } finally {
      running = false
    }
  }

  function stop(): void {
    if (timer !== undefined) {
      clearInterval(timer)
      timer = undefined
    }
  }

  function start(): void {
    stop()
    if (options.paused?.value || interval <= 0) return
    timer = setInterval(() => {
      void run()
    }, interval)
  }

  onMounted(() => {
    if (options.immediate !== false) void run()
    start()
  })

  onUnmounted(stop)

  if (options.paused) {
    watch(options.paused, (paused) => {
      if (paused) {
        stop()
      } else {
        void run()
        start()
      }
    })
  }

  return { run, start, stop }
}
