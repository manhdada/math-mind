import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { isSoundOn, onSoundChange, setSoundOn } from '../../audio/sfx'
import { vi } from '../../content/vi-content'

/** Nút bật/tắt âm thanh, lựa chọn được ghi nhớ trên thiết bị. */
export function SoundToggle({ className = '' }: { className?: string }) {
  const [on, setOn] = useState(isSoundOn())
  useEffect(() => onSoundChange(setOn), [])
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      className={`icon-btn sound-toggle ${className}`}
      onClick={() => setSoundOn(!on)}
      aria-label={on ? vi.common.soundOn : vi.common.soundOff}
      aria-pressed={on}
      title={on ? vi.common.soundOn : vi.common.soundOff}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="#57606f" />
        {on ? (
          <>
            <path d="M16 8.5a5 5 0 0 1 0 7" stroke="#57606f" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#57606f" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <path d="M16 9l5 6M21 9l-5 6" stroke="#eb3b5a" strokeWidth="2.2" strokeLinecap="round" />
        )}
      </svg>
    </motion.button>
  )
}
