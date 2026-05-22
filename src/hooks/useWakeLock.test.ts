import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useWakeLock } from './useWakeLock'

describe('useWakeLock', () => {
  const releaseMock = vi.fn()
  const requestMock = vi.fn().mockResolvedValue({ release: releaseMock })

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('calls navigator.wakeLock.request when active=true', async () => {
    Object.defineProperty(navigator, 'wakeLock', {
      value: { request: requestMock },
      configurable: true,
    })
    const { rerender } = renderHook(({ active }) => useWakeLock(active), {
      initialProps: { active: false },
    })
    rerender({ active: true })
    await vi.waitFor(() => {
      expect(requestMock).toHaveBeenCalledWith('screen')
    })
  })

  it('calls release when active becomes false', async () => {
    Object.defineProperty(navigator, 'wakeLock', {
      value: { request: requestMock },
      configurable: true,
    })
    const { rerender } = renderHook(({ active }) => useWakeLock(active), {
      initialProps: { active: true },
    })
    await vi.waitFor(() => expect(requestMock).toHaveBeenCalled())
    rerender({ active: false })
    await vi.waitFor(() => {
      expect(releaseMock).toHaveBeenCalled()
    })
  })

  it('does not throw when navigator.wakeLock is undefined', () => {
    Object.defineProperty(navigator, 'wakeLock', {
      value: undefined,
      configurable: true,
    })
    expect(() => {
      renderHook(() => useWakeLock(true))
    }).not.toThrow()
  })
})
