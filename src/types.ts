export type Quadrant = 'upper-left' | 'upper-right' | 'lower-left' | 'lower-right'

export type Side = 'inner' | 'front' | 'back'

export interface BrushingArea {
  id: string
  step: number
  quadrant: Quadrant
  side: Side
  label: string
  svgPathId: string
}

export interface SessionMode {
  id: string
  label: string
  durationPerArea: number
  totalDuration: number
  totalLabel: string
  isDefault: boolean
}

export type SessionState = 'idle' | 'running' | 'paused' | 'complete'

export interface BrushingSession {
  mode: SessionMode
  currentStep: number
  elapsedInArea: number
  remainingInArea: number
  state: SessionState
  completedSteps: Set<number>
}

export interface Quote {
  text: string
  source?: string
}
