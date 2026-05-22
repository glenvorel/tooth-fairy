import styles from './ProgressBar.module.css'

interface ProgressBarProps {
  completedSteps: number
  remainingSeconds?: number
  durationPerArea?: number
}

const TOTAL_STEPS = 12

export function ProgressBar({
  completedSteps,
  remainingSeconds,
  durationPerArea,
}: ProgressBarProps) {
  let pct: number
  if (remainingSeconds != null && durationPerArea != null && durationPerArea > 0) {
    const stepProgress = 1 - remainingSeconds / durationPerArea
    pct = ((completedSteps + stepProgress) / TOTAL_STEPS) * 100
  } else {
    pct = (completedSteps / TOTAL_STEPS) * 100
  }
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-valuenow={completedSteps}
      aria-valuemin={0}
      aria-valuemax={TOTAL_STEPS}
      aria-label={`${completedSteps} of ${TOTAL_STEPS} areas brushed`}
    >
      <div className={styles.fill} data-testid="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  )
}
