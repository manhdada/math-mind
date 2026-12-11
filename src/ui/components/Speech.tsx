import { AnimatePresence, motion } from 'framer-motion'

/** Bong bóng lời thoại của nhân vật. */
export function Speech({ text, tone = 'normal' }: { text: string; tone?: 'normal' | 'good' | 'bad' | 'hint' }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={text}
        className={`speech speech-${tone}`}
        initial={{ opacity: 0, scale: 0.8, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      >
        {text}
      </motion.div>
    </AnimatePresence>
  )
}
