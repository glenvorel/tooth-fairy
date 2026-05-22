import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useQuotes } from './useQuotes'

const makeApiResponse = (text: string, source = '') => ({
  id: '1',
  text,
  source,
  source_url: '',
  language: 'en',
  permalink: '',
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useQuotes', () => {
  it('starts with an empty array before fetch resolves', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {}))
    )
    const { result } = renderHook(() => useQuotes(12))
    expect(result.current).toHaveLength(0)
  })

  it('falls back to bundled quotes when fetch rejects', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('offline')))
    )
    const { result } = renderHook(() => useQuotes(5))
    await waitFor(() => {
      expect(result.current).toHaveLength(5)
    })
    result.current.forEach((q) => expect(q.text.trim()).not.toBe(''))
  })

  it('updates quotes with API text when fetch succeeds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(makeApiResponse('Test fact from API.')),
        })
      )
    )
    const { result } = renderHook(() => useQuotes(3))
    await waitFor(() => {
      expect(result.current[0].text).toBe('Test fact from API.')
    })
  })

  it('sanitises HTML tags from API text', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(makeApiResponse('<b>Bold fact</b>')),
        })
      )
    )
    const { result } = renderHook(() => useQuotes(1))
    await waitFor(() => {
      expect(result.current[0].text).toBe('Bold fact')
    })
  })
})
