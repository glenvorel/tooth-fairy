import { useState } from 'react'
import { DEFAULT_MODE, MODES } from '../../data/modes'
import type { SessionMode } from '../../types'
import { ModeSelector } from '../../components/ModeSelector/ModeSelector'
import styles from './HomeScreen.module.css'

interface HomeScreenProps {
  onStart: (mode: SessionMode) => void
}

export function HomeScreen({ onStart }: HomeScreenProps) {
  const [selectedMode, setSelectedMode] = useState<SessionMode>(DEFAULT_MODE)

  return (
    <div className={styles.screen}>
      <h1 className={styles.title}>Tooth Fairy</h1>
      <p className={styles.tagline}>Guided teeth brushing — every area, every time.</p>
      <ModeSelector modes={MODES} selected={selectedMode} onChange={setSelectedMode} />
      <button className={styles.startBtn} onClick={() => onStart(selectedMode)}>
        Start
      </button>
    </div>
  )
}
