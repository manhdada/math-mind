import { motion } from 'framer-motion'

export function ProgressBar({ value, max, color = '#20bf6b', height = 14 }: { value: number; max: number; color?: string; height?: number }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
  return (
    <div className="pbar" style={{ height }} role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <motion.div className="pbar-fill" style={{ background: color }} initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
    </div>
  )
}
