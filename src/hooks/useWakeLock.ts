import { useEffect, useRef } from 'react'

export function useWakeLock(active: boolean): void {
  const wakeLockRef = useRef<WakeLockSentinel | null>(null)

  useEffect(() => {
    if (!('wakeLock' in navigator) || !navigator.wakeLock) return

    if (active) {
      navigator.wakeLock
        .request('screen')
        .then((sentinel) => {
          wakeLockRef.current = sentinel
        })
        .catch(() => {
          // Wake lock request may fail (e.g. page not visible)
        })
    } else {
      const sentinel = wakeLockRef.current
      if (sentinel) {
        wakeLockRef.current = null
        Promise.resolve(sentinel.release()).catch(() => {})
      }
    }

    return () => {
      const sentinel = wakeLockRef.current
      if (sentinel) {
        wakeLockRef.current = null
        Promise.resolve(sentinel.release()).catch(() => {})
      }
    }
  }, [active])
}
