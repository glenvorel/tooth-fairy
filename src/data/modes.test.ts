import { describe, it, expect } from 'vitest'
import { MODES, DEFAULT_MODE } from './modes'

describe('modes', () => {
  it('has exactly 2 entries', () => {
    expect(MODES).toHaveLength(2)
  })

  it('short mode has durationPerArea=20, totalDuration=240, isDefault=true', () => {
    const short = MODES.find((m) => m.id === 'short')
    expect(short).toBeDefined()
    expect(short!.durationPerArea).toBe(20)
    expect(short!.totalDuration).toBe(240)
    expect(short!.isDefault).toBe(true)
  })

  it('long mode has durationPerArea=30, totalDuration=360, isDefault=false', () => {
    const long = MODES.find((m) => m.id === 'long')
    expect(long).toBeDefined()
    expect(long!.durationPerArea).toBe(30)
    expect(long!.totalDuration).toBe(360)
    expect(long!.isDefault).toBe(false)
  })

  it('DEFAULT_MODE is the short mode', () => {
    expect(DEFAULT_MODE).toBe(MODES[0])
    expect(DEFAULT_MODE.isDefault).toBe(true)
  })
})
