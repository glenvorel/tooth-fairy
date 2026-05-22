import { AnimatePresence, motion } from 'framer-motion'
import { useSession } from './hooks/useSession'
import { useWakeLock } from './hooks/useWakeLock'
import { BRUSHING_SEQUENCE } from './data/sequence'
import { HomeScreen } from './screens/HomeScreen/HomeScreen'
import { SessionScreen } from './screens/SessionScreen/SessionScreen'
import { CompletionScreen } from './screens/CompletionScreen/CompletionScreen'

const slideVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
}

export default function App() {
  const session = useSession()
  useWakeLock(session.state === 'running')

  const currentArea = session.currentStep > 0 ? BRUSHING_SEQUENCE[session.currentStep - 1] : null

  return (
    <AnimatePresence mode="wait">
      {session.state === 'idle' && (
        <motion.div
          key="home"
          variants={slideVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.35 }}
        >
          <HomeScreen onStart={session.start} />
        </motion.div>
      )}

      {(session.state === 'running' || session.state === 'paused') && currentArea && (
        <motion.div
          key="session"
          variants={slideVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.35 }}
        >
          <SessionScreen
            currentArea={currentArea}
            completedSteps={session.completedSteps}
            remainingSeconds={session.remainingInArea}
            sessionState={session.state}
            mode={session.mode!}
            onPause={session.pause}
            onResume={session.resume}
            onStop={session.stop}
          />
        </motion.div>
      )}

      {session.state === 'complete' && session.mode && (
        <motion.div
          key="complete"
          variants={slideVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.35 }}
        >
          <CompletionScreen sessionMode={session.mode} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
