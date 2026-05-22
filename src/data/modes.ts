import type { SessionMode } from '../types'

export const MODES: SessionMode[] = [
  {
    id: 'short',
    label: 'Short',
    durationPerArea: 20,
    totalDuration: 240,
    totalLabel: '4 minutes',
    isDefault: true,
  },
  {
    id: 'long',
    label: 'Long',
    durationPerArea: 30,
    totalDuration: 360,
    totalLabel: '6 minutes',
    isDefault: false,
  },
]

export const DEFAULT_MODE: SessionMode = MODES[0]
