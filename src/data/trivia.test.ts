import { describe, it, expect } from 'vitest'
import { BUNDLED_TRIVIA } from './trivia'

describe('BUNDLED_TRIVIA', () => {
  it('has at least 20 items', () => {
    expect(BUNDLED_TRIVIA.length).toBeGreaterThanOrEqual(20)
  })

  it('every item has non-empty text after trimming', () => {
    BUNDLED_TRIVIA.forEach((q) => {
      expect(q.text.trim()).not.toBe('')
    })
  })

  it('all text values are unique', () => {
    const texts = BUNDLED_TRIVIA.map((q) => q.text)
    expect(new Set(texts).size).toBe(texts.length)
  })

  it('no item text contains HTML tags', () => {
    BUNDLED_TRIVIA.forEach((q) => {
      expect(q.text).not.toMatch(/</)
    })
  })
})
