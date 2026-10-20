import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useAutoRefresh } from '../src'

const Probe = defineComponent({
  props: {
    poll: { type: Function, required: true },
    interval: { type: Number, default: 1000 },
  },
  setup(props) {
    useAutoRefresh(() => (props.poll as () => Promise<void>)(), {
      interval: props.interval,
    })
    return () => null
  },
})

describe('useAutoRefresh', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('polls immediately and on an interval until unmounted', async () => {
    vi.useFakeTimers()
    const poll = vi.fn(async () => {})
    const wrapper = mount(Probe, { props: { poll, interval: 1000 } })

    await flushPromises()
    expect(poll).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(1000)
    expect(poll).toHaveBeenCalledTimes(2)

    wrapper.unmount()
    await vi.advanceTimersByTimeAsync(1000)
    expect(poll).toHaveBeenCalledTimes(2)
  })
})
