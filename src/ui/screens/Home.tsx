import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { randomLine, vi, withName } from '../../content/vi-content'
import { levelInfo } from '../../game/levels'
import { totalStars } from '../../game/rewards'
import { useGame, usePlayer } from '../../state/GameContext'
import { Mascot } from '../components/Mascot'
import { Modal } from '../components/Modal'
import { ProgressBar } from '../components/ProgressBar'
import { SoundToggle } from '../components/SoundToggle'
import { Speech } from '../components/Speech'
import { Star } from '../components/Stars'
import type { Go } from '../nav'

export function Home({ go }: { go: Go }) {
  const save = usePlayer()
  const { rename } = useGame()
  const info = levelInfo(save.xp)
  const greeting = useMemo(() => withName(randomLine(vi.mascot.greetings), save.name), [save.name])
  const [renaming, setRenaming] = useState(false)
  const [newName, setNewName] = useState(save.name)
  const badgeCount = Object.keys(save.badges).length

  return (
    <div className="screen home">
      <SoundToggle className="home-sound" />
      <motion.h1 className="logo logo-small" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        {vi.app.name}
      </motion.h1>

      <div className="home-hero">
        <Speech text={greeting} />
        <Mascot mood="idle" size={150} />
      </div>

      <motion.section className="card player-card" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
        <div className="player-head">
          <button className="player-name" onClick={() => setRenaming(true)} aria-label={vi.home.changeName}>
            {save.name} <span className="pencil">✎</span>
          </button>
          <span className="level-pill">{vi.home.levelLabel(info.level)}</span>
        </div>
        <ProgressBar value={info.current} max={info.needed} color="linear-gradient(90deg,#54a0ff,#5f27cd)" />
        <div className="xp-line">
          <span>
            {info.current}/{info.needed} {vi.common.xp}
          </span>
          <span>{vi.home.xpToNext(info.needed - info.current)}</span>
        </div>
        <div className="stat-row">
          <div className="stat">
            <Star filled size={30} />
            <b>{totalStars(save)}</b>
            <small>{vi.common.stars}</small>
          </div>
          <div className="stat">
            <span className="stat-icon">🔥</span>
            <b>{save.streak.current}</b>
            <small>{vi.common.streak}</small>
          </div>
          <div className="stat">
            <span className="stat-icon">🏅</span>
            <b>{badgeCount}</b>
            <small>{vi.home.badges}</small>
          </div>
        </div>
        <p className="streak-note">{vi.home.streak(save.streak.current)}</p>
      </motion.section>

      <motion.button
        className="btn btn-primary btn-xl btn-pulse"
        whileTap={{ scale: 0.94 }}
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 1.6, repeat: Infinity }}
        onClick={() => go({ name: 'map' })}
      >
        ▶ {vi.home.startAdventure}
      </motion.button>
      <motion.button className="btn btn-secondary btn-lg" whileTap={{ scale: 0.95 }} onClick={() => go({ name: 'progress' })}>
        📈 {vi.common.progress}
      </motion.button>

      <Modal open={renaming} onClose={() => setRenaming(false)}>
        <form
          className="name-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (newName.trim()) rename(newName.trim())
            setRenaming(false)
          }}
        >
          <label className="label-big" htmlFor="rename">
            {vi.onboarding.askName}
          </label>
          <input id="rename" className="text-input" value={newName} maxLength={20} onChange={(e) => setNewName(e.target.value)} />
          <button className="btn btn-primary btn-lg" type="submit">
            {vi.common.ok}
          </button>
        </form>
      </Modal>
    </div>
  )
}
