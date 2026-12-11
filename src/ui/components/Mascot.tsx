import { motion, useAnimationControls } from 'framer-motion'
import { useEffect } from 'react'

export type Mood = 'idle' | 'happy' | 'sad' | 'think' | 'cheer'

interface Props {
  mood?: Mood
  size?: number
  /** Đổi giá trị để kích hoạt lại hiệu ứng (ví dụ sau mỗi câu trả lời). */
  pulse?: number
}

/** Nhân vật đồng hành Bíp — robot nhỏ vẽ bằng SVG, chuyển động bằng Framer Motion. */
export function Mascot({ mood = 'idle', size = 120, pulse = 0 }: Props) {
  const body = useAnimationControls()

  useEffect(() => {
    if (mood === 'happy' || mood === 'cheer') {
      void body.start({ y: [0, -18, 0, -10, 0], rotate: [0, -6, 6, 0], transition: { duration: 0.7 } })
    } else if (mood === 'sad') {
      void body.start({ x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.45 } })
    } else {
      void body.start({ y: 0, x: 0, rotate: 0 })
    }
  }, [mood, pulse, body])

  const eyeY = mood === 'sad' ? 62 : 58
  const mouth =
    mood === 'happy' || mood === 'cheer'
      ? 'M48 80 Q60 94 72 80'
      : mood === 'sad'
        ? 'M50 88 Q60 80 70 88'
        : mood === 'think'
          ? 'M52 84 L68 82'
          : 'M50 82 Q60 90 70 82'

  return (
    <motion.div
      className="mascot"
      style={{ width: size, height: size * 1.15 }}
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden
    >
      <motion.svg viewBox="0 0 120 138" width={size} height={size * 1.15} animate={body}>
        {/* Ăng-ten */}
        <line x1="60" y1="22" x2="60" y2="8" stroke="#4b6584" strokeWidth="4" strokeLinecap="round" />
        <motion.circle
          cx="60"
          cy="8"
          r="6"
          fill={mood === 'cheer' || mood === 'happy' ? '#feca57' : '#ff6b6b'}
          animate={{ scale: [1, 1.25, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
        {/* Tai */}
        <rect x="6" y="48" width="12" height="26" rx="6" fill="#45aaf2" />
        <rect x="102" y="48" width="12" height="26" rx="6" fill="#45aaf2" />
        {/* Đầu */}
        <rect x="14" y="22" width="92" height="78" rx="30" fill="#74c0fc" stroke="#2d98da" strokeWidth="4" />
        <rect x="26" y="36" width="68" height="54" rx="22" fill="#e8f7ff" />
        {/* Mắt */}
        {mood === 'happy' || mood === 'cheer' ? (
          <>
            <path d="M36 60 Q44 50 52 60" stroke="#2f3640" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M68 60 Q76 50 84 60" stroke="#2f3640" strokeWidth="5" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <motion.g
            animate={{ scaleY: [1, 1, 0.1, 1] }}
            transition={{ duration: 3.5, repeat: Infinity, times: [0, 0.9, 0.95, 1] }}
            style={{ originY: `${eyeY}px` }}
          >
            <circle cx="44" cy={eyeY} r="7" fill="#2f3640" />
            <circle cx="76" cy={eyeY} r="7" fill="#2f3640" />
            <circle cx="46.5" cy={eyeY - 2.5} r="2.4" fill="#fff" />
            <circle cx="78.5" cy={eyeY - 2.5} r="2.4" fill="#fff" />
          </motion.g>
        )}
        {mood === 'think' && <circle cx="92" cy="30" r="4" fill="#a4b0be" />}
        {/* Má hồng */}
        <circle cx="34" cy="74" r="5" fill="#ff9ff3" opacity="0.7" />
        <circle cx="86" cy="74" r="5" fill="#ff9ff3" opacity="0.7" />
        {/* Miệng */}
        <path d={mouth} stroke="#2f3640" strokeWidth="4" fill="none" strokeLinecap="round" />
        {/* Thân */}
        <rect x="34" y="100" width="52" height="32" rx="14" fill="#74c0fc" stroke="#2d98da" strokeWidth="4" />
        <circle cx="60" cy="116" r="7" fill="#feca57" />
        <text x="60" y="120" textAnchor="middle" fontSize="10" fontWeight="800" fill="#b8860b">
          +
        </text>
      </motion.svg>
    </motion.div>
  )
}
