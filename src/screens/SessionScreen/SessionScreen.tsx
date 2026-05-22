import { DentalArch } from '../../components/DentalArch/DentalArch'
import { Timer } from '../../components/Timer/Timer'
import { ProgressBar } from '../../components/ProgressBar/ProgressBar'
import { useQuotes } from '../../hooks/useQuotes'
import { BRUSHING_SEQUENCE } from '../../data/sequence'
import type { BrushingArea, SessionMode, SessionState } from '../../types'
import styles from './SessionScreen.module.css'

interface SessionScreenProps {
  currentArea: BrushingArea
  completedSteps: Set<number>
  remainingSeconds: number
  sessionState: SessionState
  mode: SessionMode
  onPause: () => void
  onResume: () => void
  onStop: () => void
}

export function SessionScreen({
  currentArea,
  completedSteps,
  remainingSeconds,
  sessionState,
  mode,
  onPause,
  onResume,
  onStop,
}: SessionScreenProps) {
  const totalSteps = BRUSHING_SEQUENCE.length
  const isPaused = sessionState === 'paused'
  const completedZoneIds = new Set(
    [...completedSteps].map((step) => BRUSHING_SEQUENCE[step - 1]?.svgPathId).filter(Boolean)
  )
  const quotes = useQuotes(totalSteps)
  const currentQuote = quotes[currentArea.step - 1]

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <p className={styles.stepCounter}>
          Step {currentArea.step} of {totalSteps} — {currentArea.label}
        </p>
        <div role="status" aria-live="polite" aria-atomic="true" className={styles.quoteSlot}>
          {currentQuote && (
            <>
              <p className={styles.quoteText}>{currentQuote.text}</p>
              {currentQuote.source && <p className={styles.quoteSource}>— {currentQuote.source}</p>}
            </>
          )}
        </div>
      </header>

      <div className={`${styles.archContainer} ${isPaused ? styles.paused : ''}`}>
        <div className={`${styles.archWrapper} ${isPaused ? styles.paused : ''}`}>
          <DentalArch
            activeZoneId={isPaused ? null : currentArea.svgPathId}
            completedZoneIds={completedZoneIds}
          />
        </div>
      </div>

      <div className={styles.timerContainer}>
        <Timer seconds={remainingSeconds} />
      </div>

      <div className={styles.progressContainer}>
        <ProgressBar
          completedSteps={completedSteps.size}
          remainingSeconds={remainingSeconds}
          durationPerArea={mode.durationPerArea}
        />
      </div>

      <div className={styles.controls}>
        {sessionState === 'running' && (
          <button className={styles.btnPause} onClick={onPause}>
            Pause
          </button>
        )}
        {isPaused && (
          <button className={styles.btnResume} onClick={onResume}>
            Resume
          </button>
        )}
        <button className={styles.btnStop} onClick={onStop}>
          Stop
        </button>
      </div>
    </div>
  )
}
