import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { sfx } from './audio/sfx'
import { useGame } from './state/GameContext'
import type { Screen } from './ui/nav'
import { Home } from './ui/screens/Home'
import { Onboarding } from './ui/screens/Onboarding'
import { PlayScreen } from './ui/screens/PlayScreen'
import { ProgressScreen } from './ui/screens/ProgressScreen'
import { RewardScreen } from './ui/screens/RewardScreen'
import { WorldMap } from './ui/screens/WorldMap'
import { ZoneScreen } from './ui/screens/ZoneScreen'
import { getStage } from './game/zones'

/** Sau mỗi 3 màn liên tiếp, gợi ý nghỉ ngơi. */
const REST_EVERY = 3

export default function App() {
  const { save } = useGame()
  const [screen, setScreen] = useState<Screen>(save ? { name: 'home' } : { name: 'onboarding' })
  const sessionLevels = useRef(0)

  // Tiếng "tách" cho mọi nút điều hướng (bàn phím, đáp án, gợi ý có âm thanh riêng).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest?.('button')
      if (!btn || btn.disabled || btn.closest('.keypad, .options') || btn.matches('.hint-btn, .btn-alt, .sound-toggle')) return
      sfx.click()
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])
  const go = (s: Screen) => {
    setScreen(s)
    window.scrollTo(0, 0)
  }

  const current: Screen = !save && screen.name !== 'onboarding' ? { name: 'onboarding' } : screen
  const key = current.name === 'play' ? `play-${current.run}` : current.name === 'zone' ? `zone-${current.zone}` : current.name

  return (
    <div className="app">
      <AnimatePresence mode="wait">
        <motion.main
          key={key}
          className="app-main"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.22 }}
        >
          {current.name === 'onboarding' && <Onboarding onDone={() => go({ name: 'home' })} />}
          {current.name === 'home' && <Home go={go} />}
          {current.name === 'map' && <WorldMap go={go} />}
          {current.name === 'zone' && <ZoneScreen zone={current.zone} go={go} />}
          {current.name === 'play' && (
            <PlayScreen
              stageId={current.stageId}
              onExit={() => go({ name: 'zone', zone: getStage(current.stageId).zone })}
              onFinish={(outcome) => {
                sessionLevels.current += 1
                go({ name: 'reward', outcome, rest: sessionLevels.current % REST_EVERY === 0 })
              }}
            />
          )}
          {current.name === 'reward' && <RewardScreen outcome={current.outcome} rest={current.rest} go={go} />}
          {current.name === 'progress' && <ProgressScreen go={go} />}
        </motion.main>
      </AnimatePresence>
    </div>
  )
}
