import { useCallback, useEffect, useRef, useState } from 'react'
import { BRUSHING_SEQUENCE } from '../data/sequence'
import type { SessionMode, SessionState } from '../types'

export interface SessionHookResult {
  state: SessionState
  currentStep: number
  remainingInArea: number
  completedSteps: Set<number>
  mode: SessionMode | null
  start: (mode: SessionMode) => void
  pause: () => void
  resume: () => void
  stop: () => void
}

const TICK_INTERVAL_MS = 100

export function useSession(): SessionHookResult {
  const [state, setState] = useState<SessionState>('idle')
  const [currentStep, setCurrentStep] = useState(0)
  const [remainingInArea, setRemainingInArea] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())
  const [mode, setMode] = useState<SessionMode | null>(null)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const autoReturnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stateRef = useRef<SessionState>('idle')
  const modeRef = useRef<SessionMode | null>(null)
  const currentStepRef = useRef(0)
  // Track elapsed time using Date.now() for drift-free counting
  const tickStartTimeRef = useRef<number>(0)
  const elapsedAtTickStartRef = useRef<number>(0)

  const clearInterval_ = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const advanceTick = useCallback(() => {
    if (stateRef.current !== 'running') return
    const elapsed = elapsedAtTickStartRef.current + (Date.now() - tickStartTimeRef.current) / 1000
    const durationPerArea = modeRef.current!.durationPerArea
    const remaining = Math.max(0, durationPerArea - elapsed)
    setRemainingInArea(Math.ceil(remaining))

    if (elapsed >= durationPerArea) {
      const finishedStep = currentStepRef.current
      const nextStep = finishedStep + 1

      if (nextStep > BRUSHING_SEQUENCE.length) {
        // Session complete — clear the interval
        clearInterval_()
        setCompletedSteps((prev) => new Set([...prev, finishedStep]))
        setState('complete')
        stateRef.current = 'complete'
        setRemainingInArea(0)

        autoReturnTimerRef.current = setTimeout(() => {
          setState('idle')
          stateRef.current = 'idle'
          setCurrentStep(0)
          currentStepRef.current = 0
          setRemainingInArea(0)
          setCompletedSteps(new Set())
          setMode(null)
          modeRef.current = null
        }, 5000)
        return
      }

      // Advance to next step — keep interval running, just reset time refs
      setCompletedSteps((prev) => new Set([...prev, finishedStep]))
      currentStepRef.current = nextStep
      setCurrentStep(nextStep)
      elapsedAtTickStartRef.current = 0
      tickStartTimeRef.current = Date.now()
      setRemainingInArea(modeRef.current!.durationPerArea)
    }
  }, [clearInterval_])

  const startInterval = useCallback(() => {
    clearInterval_()
    tickStartTimeRef.current = Date.now()
    intervalRef.current = setInterval(advanceTick, TICK_INTERVAL_MS)
  }, [clearInterval_, advanceTick])

  const start = useCallback(
    (selectedMode: SessionMode) => {
      if (autoReturnTimerRef.current) {
        clearTimeout(autoReturnTimerRef.current)
        autoReturnTimerRef.current = null
      }
      modeRef.current = selectedMode
      setMode(selectedMode)
      currentStepRef.current = 1
      setCurrentStep(1)
      elapsedAtTickStartRef.current = 0
      setRemainingInArea(selectedMode.durationPerArea)
      setCompletedSteps(new Set())
      setState('running')
      stateRef.current = 'running'
      startInterval()
    },
    [startInterval]
  )

  const pause = useCallback(() => {
    // Save elapsed time so resume can continue from the right place
    elapsedAtTickStartRef.current += (Date.now() - tickStartTimeRef.current) / 1000
    clearInterval_()
    setState('paused')
    stateRef.current = 'paused'
  }, [clearInterval_])

  const resume = useCallback(() => {
    setState('running')
    stateRef.current = 'running'
    tickStartTimeRef.current = Date.now()
    intervalRef.current = setInterval(advanceTick, TICK_INTERVAL_MS)
  }, [advanceTick])

  const stop = useCallback(() => {
    if (autoReturnTimerRef.current) {
      clearTimeout(autoReturnTimerRef.current)
      autoReturnTimerRef.current = null
    }
    clearInterval_()
    setState('idle')
    stateRef.current = 'idle'
    setCurrentStep(0)
    currentStepRef.current = 0
    setRemainingInArea(0)
    elapsedAtTickStartRef.current = 0
    setCompletedSteps(new Set())
    setMode(null)
    modeRef.current = null
  }, [clearInterval_])

  // Handle background/foreground visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && stateRef.current === 'running') {
        elapsedAtTickStartRef.current += (Date.now() - tickStartTimeRef.current) / 1000
        clearInterval_()
      } else if (document.visibilityState === 'visible' && stateRef.current === 'running') {
        tickStartTimeRef.current = Date.now()
        intervalRef.current = setInterval(advanceTick, TICK_INTERVAL_MS)
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [clearInterval_, advanceTick])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval_()
      if (autoReturnTimerRef.current) {
        clearTimeout(autoReturnTimerRef.current)
      }
    }
  }, [clearInterval_])

  return { state, currentStep, remainingInArea, completedSteps, mode, start, pause, resume, stop }
}
