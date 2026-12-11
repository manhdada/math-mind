import { motion } from 'framer-motion'

export function Star({ filled, size = 28, delay = 0, animate = false }: { filled: boolean; size?: number; delay?: number; animate?: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      initial={animate ? { scale: 0, rotate: -90 } : false}
      animate={animate ? { scale: 1, rotate: 0 } : undefined}
      transition={{ delay, type: 'spring', stiffness: 260, damping: 12 }}
      aria-hidden
    >
      <path
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
        fill={filled ? '#feca57' : '#dfe4ea'}
        stroke={filled ? '#e1a100' : '#c8ced6'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </motion.svg>
  )
}

export function StarRow({ count, size = 22, max = 3 }: { count: number; size?: number; max?: number }) {
  return (
    <span className="star-row" aria-label={`${count}/${max} sao`}>
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} filled={i < count} size={size} />
      ))}
    </span>
  )
}
