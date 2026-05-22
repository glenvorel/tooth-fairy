import styles from './Timer.module.css'

interface TimerProps {
  seconds: number
}

export function Timer({ seconds }: TimerProps) {
  return <div className={styles.timer}>{Math.ceil(seconds)}</div>
}
