import { describe, it, expect } from 'vitest'
import { BRUSHING_SEQUENCE } from './sequence'

describe('sequence', () => {
  it('has exactly 12 items', () => {
    expect(BRUSHING_SEQUENCE).toHaveLength(12)
  })

  it('step values are 1–12 with no gaps', () => {
    const steps = BRUSHING_SEQUENCE.map((s) => s.step).sort((a, b) => a - b)
    expect(steps).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  })

  it('first 4 steps have side=front', () => {
    const first4 = BRUSHING_SEQUENCE.slice(0, 4)
    first4.forEach((s) => expect(s.side).toBe('front'))
  })

  it('next 4 steps have side=inner', () => {
    const next4 = BRUSHING_SEQUENCE.slice(4, 8)
    next4.forEach((s) => expect(s.side).toBe('inner'))
  })

  it('last 4 steps have side=back', () => {
    const last4 = BRUSHING_SEQUENCE.slice(8, 12)
    last4.forEach((s) => expect(s.side).toBe('back'))
  })

  it('within each side group quadrant order is LL/LR/UR/UL', () => {
    const expectedOrder = ['lower-left', 'lower-right', 'upper-right', 'upper-left']
    for (let groupStart = 0; groupStart < 12; groupStart += 4) {
      const group = BRUSHING_SEQUENCE.slice(groupStart, groupStart + 4)
      expect(group.map((s) => s.quadrant)).toEqual(expectedOrder)
    }
  })

  it('each item has non-empty id, label, and svgPathId', () => {
    BRUSHING_SEQUENCE.forEach((s) => {
      expect(s.id).toBeTruthy()
      expect(s.label).toBeTruthy()
      expect(s.svgPathId).toBeTruthy()
    })
  })

  it('svgPathId follows zone-{side}-{quadrant} pattern', () => {
    BRUSHING_SEQUENCE.forEach((s) => {
      expect(s.svgPathId).toBe(`zone-${s.side}-${s.quadrant}`)
    })
  })
})
