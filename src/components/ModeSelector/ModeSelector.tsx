import type { SessionMode } from '../../types'
import styles from './ModeSelector.module.css'

interface ModeSelectorProps {
  modes: SessionMode[]
  selected: SessionMode
  onChange: (mode: SessionMode) => void
}

export function ModeSelector({ modes, selected, onChange }: ModeSelectorProps) {
  return (
    <div className={styles.container} role="group" aria-label="Session length">
      {modes.map((mode) => (
        <button
          key={mode.id}
          className={`${styles.pill} ${selected.id === mode.id ? styles.active : ''}`}
          aria-pressed={selected.id === mode.id}
          onClick={() => onChange(mode)}
        >
          <span className={styles.label}>{mode.label}</span>
          <span className={styles.totalLabel}>{mode.totalLabel}</span>
        </button>
      ))}
    </div>
  )
}
