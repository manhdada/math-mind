import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

export function TopBar({ onBack, title, right }: { onBack?: () => void; title?: ReactNode; right?: ReactNode }) {
  return (
    <header className="topbar">
      {onBack ? (
        <motion.button whileTap={{ scale: 0.9 }} className="icon-btn" onClick={onBack} aria-label="Quay lại">
          ‹
        </motion.button>
      ) : (
        <span className="icon-btn-spacer" />
      )}
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-right">{right}</div>
    </header>
  )
}
