import { useEffect, useState } from 'react'
import type { SessionMode } from '../../types'
import styles from './CompletionScreen.module.css'

interface CompletionScreenProps {
  sessionMode: SessionMode
}

const COUNTDOWN_SECONDS = 5
const CIRCUMFERENCE = 2 * Math.PI * 34 // r=34

const CONFETTI_COLORS = [
  'var(--accent-cyan)',
  'var(--accent-violet)',
  'var(--accent-lime)',
  '#ff4b6e',
  '#ffdd57',
]
const CONFETTI_COUNT = 50

// Pre-compute particle styles at module level (stable across renders, avoids impure calls in render)
const PARTICLES = Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  tx: `${(Math.random() - 0.5) * 300}px`,
  ty: `${-(Math.random() * 300 + 60)}px`,
  rot: `${Math.random() * 1080}deg`,
  delay: `${Math.random() * 0.8}s`,
  size: `${6 + Math.random() * 6}px`,
  shape: i % 3 === 0 ? '50%' : i % 3 === 1 ? '2px' : '0',
}))

export function CompletionScreen({ sessionMode }: CompletionScreenProps) {
  const [remaining, setRemaining] = useState(COUNTDOWN_SECONDS)

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const progress = remaining / COUNTDOWN_SECONDS
  const dashOffset = CIRCUMFERENCE * (1 - progress)

  return (
    <div className={styles.screen}>
      <div className={styles.confetti} data-testid="confetti">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className={styles.particle}
            style={
              {
                '--color': p.color,
                '--tx': p.tx,
                '--ty': p.ty,
                '--rot': p.rot,
                '--size': p.size,
                '--shape': p.shape,
                animationDelay: p.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <h1 className={styles.heading}>All done! Great job brushing.</h1>
      <p className={styles.duration}>You brushed for {sessionMode.totalLabel}.</p>

      <div
        className={styles.countdownWrapper}
        data-testid="auto-return-countdown"
        aria-label={`Returning to home in ${remaining} seconds`}
      >
        <svg className={styles.countdownRing} width="80" height="80" viewBox="0 0 80 80">
          <circle className={styles.countdownTrack} cx="40" cy="40" r="34" />
          <circle
            className={styles.countdownArc}
            cx="40"
            cy="40"
            r="34"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span className={styles.countdownLabel}>{remaining}</span>
      </div>
    </div>
  )
}
