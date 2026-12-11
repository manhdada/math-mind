import { motion } from 'framer-motion'
import { useState } from 'react'
import { vi } from '../../content/vi-content'
import { useGame } from '../../state/GameContext'
import { Mascot } from '../components/Mascot'
import { Speech } from '../components/Speech'

export function Onboarding({ onDone }: { onDone: () => void }) {
  const { createPlayer } = useGame()
  const [name, setName] = useState('')
  const submit = () => {
    createPlayer(name.trim() || vi.onboarding.defaultName)
    onDone()
  }
  return (
    <div className="screen screen-center onboarding">
      <motion.h1 className="logo" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        {vi.app.name}
      </motion.h1>
      <p className="tagline">{vi.app.tagline}</p>
      <Mascot mood="happy" size={140} />
      <Speech text={vi.onboarding.intro} />
      <form
        className="name-form"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label htmlFor="player-name" className="label-big">
          {vi.onboarding.askName}
        </label>
        <input
          id="player-name"
          className="text-input"
          value={name}
          maxLength={20}
          autoComplete="off"
          placeholder={vi.onboarding.namePlaceholder}
          onChange={(e) => setName(e.target.value)}
        />
        <motion.button whileTap={{ scale: 0.95 }} className="btn btn-primary btn-xl" type="submit">
          {vi.onboarding.go}
        </motion.button>
      </form>
    </div>
  )
}
