import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSession } from './useSession'
import { MODES } from '../data/modes'

const shortMode = MODES[0]
const longMode = MODES[1]

// Helper: advance fake timers by `ms` milliseconds synchronously
function advanceMs(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('useSession', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('initial state is idle', () => {
    const { result } = renderHook(() => useSession())
    expect(result.current.state).toBe('idle')
    expect(result.current.currentStep).toBe(0)
  })

  it('start(shortMode) transitions to running with currentStep=1', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(shortMode)
    })
    expect(result.current.state).toBe('running')
    expect(result.current.currentStep).toBe(1)
  })

  it('advancing 20s advances to step 2', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(shortMode)
    })
    advanceMs(20100)
    expect(result.current.currentStep).toBe(2)
  })

  it('after 12 areas (240s) state becomes complete', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(shortMode)
    })
    advanceMs(241000)
    expect(result.current.state).toBe('complete')
    expect(result.current.currentStep).toBe(12)
  })

  it('remainingInArea counts down correctly', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(shortMode)
    })
    advanceMs(5100)
    expect(result.current.remainingInArea).toBeLessThanOrEqual(15)
    expect(result.current.remainingInArea).toBeGreaterThan(0)
  })

  it('completedSteps accumulates as steps finish', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(shortMode)
    })
    advanceMs(41000) // 2 steps
    expect(result.current.completedSteps.size).toBeGreaterThanOrEqual(1)
  })

  it('auto-returns to idle after complete + 5s', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(shortMode)
    })
    advanceMs(241000)
    expect(result.current.state).toBe('complete')
    advanceMs(5000)
    expect(result.current.state).toBe('idle')
  })

  it('long mode uses 30s per area', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(longMode)
    })
    advanceMs(29900)
    expect(result.current.currentStep).toBe(1)
    advanceMs(1000)
    expect(result.current.currentStep).toBe(2)
  })

  it('pause() transitions state to paused and freezes remainingInArea', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(shortMode)
    })
    advanceMs(8100) // ~8s elapsed, ~12s remaining
    act(() => {
      result.current.pause()
    })
    expect(result.current.state).toBe('paused')
    const frozenRemaining = result.current.remainingInArea
    advanceMs(5000) // ticks do not fire while paused
    expect(result.current.remainingInArea).toBe(frozenRemaining)
  })

  it('resume() transitions back to running', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(shortMode)
    })
    advanceMs(8100)
    act(() => {
      result.current.pause()
    })
    expect(result.current.state).toBe('paused')
    act(() => {
      result.current.resume()
    })
    expect(result.current.state).toBe('running')
    // After resuming, further ticks should advance
    advanceMs(12100) // remaining ~12s
    expect(result.current.currentStep).toBe(2)
  })

  it('stop() resets state to idle and clears completedSteps', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.start(shortMode)
    })
    advanceMs(20100)
    expect(result.current.currentStep).toBe(2)
    act(() => {
      result.current.stop()
    })
    expect(result.current.state).toBe('idle')
    expect(result.current.currentStep).toBe(0)
    expect(result.current.completedSteps.size).toBe(0)
  })
})
