import { motion, useAnimationControls } from 'framer-motion'
import { useEffect } from 'react'

const LOOKS: Record<string, { body: string; dark: string; horns: boolean; legs?: boolean; wings?: boolean }> = {
  village1: { body: '#ff9f43', dark: '#d35400', horns: true },
  village2: { body: '#ee5253', dark: '#a8323e', horns: true, wings: true },
  forest1: { body: '#8854d0', dark: '#5f27cd', horns: false, legs: true },
  forest2: { body: '#10ac84', dark: '#0a7a5c', horns: false, wings: true },
  castle1: { body: '#4b7bec', dark: '#3867d6', horns: true, legs: true },
  castle2: { body: '#a55eea', dark: '#8854d0', horns: true, wings: true },
  kingdom1: { body: '#fd79a8', dark: '#e84393', horns: true, legs: true },
  kingdom2: { body: '#00cec9', dark: '#00a8a3', horns: true, wings: true },
}

interface Props {
  bossId: string
  hit: number
  defeated?: boolean
  size?: number
}

/** Boss vẽ bằng SVG: rung khi bị đánh, biến mất khi bị hạ. */
export function Boss({ bossId, hit, defeated = false, size = 130 }: Props) {
  const look = LOOKS[bossId] ?? LOOKS.village1
  const ctrl = useAnimationControls()

  useEffect(() => {
    if (hit > 0 && !defeated) {
      void ctrl.start({
        x: [0, 14, -12, 8, -4, 0],
        rotate: [0, 8, -6, 3, 0],
        filter: ['brightness(1)', 'brightness(2.2)', 'brightness(1)'],
        transition: { duration: 0.5 },
      })
    }
  }, [hit, defeated, ctrl])

  useEffect(() => {
    if (defeated) void ctrl.start({ scale: [1, 1.2, 0], rotate: [0, 0, 360], opacity: [1, 1, 0], transition: { duration: 0.9 } })
  }, [defeated, ctrl])

  return (
    <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 1.8, repeat: Infinity }} style={{ width: size, height: size }}>
      <motion.svg viewBox="0 0 140 140" width={size} height={size} animate={ctrl}>
        {look.wings && (
          <>
            <path d="M22 70 Q-4 40 10 24 Q22 46 38 52Z" fill={look.dark} />
            <path d="M118 70 Q144 40 130 24 Q118 46 102 52Z" fill={look.dark} />
          </>
        )}
        {look.legs &&
          [0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path d={`M40 ${80 + i * 10} Q${14 - i * 2} ${78 + i * 14} ${8 + i * 3} ${100 + i * 10}`} stroke={look.dark} strokeWidth="6" fill="none" strokeLinecap="round" />
              <path d={`M100 ${80 + i * 10} Q${126 + i * 2} ${78 + i * 14} ${132 - i * 3} ${100 + i * 10}`} stroke={look.dark} strokeWidth="6" fill="none" strokeLinecap="round" />
            </g>
          ))}
        {look.horns && (
          <>
            <path d="M40 40 L30 10 L56 32Z" fill="#fff3e0" stroke={look.dark} strokeWidth="3" />
            <path d="M100 40 L110 10 L84 32Z" fill="#fff3e0" stroke={look.dark} strokeWidth="3" />
          </>
        )}
        <ellipse cx="70" cy="78" rx="48" ry="50" fill={look.body} stroke={look.dark} strokeWidth="5" />
        {/* Mắt giận dữ */}
        <path d="M42 58 L62 66" stroke="#2f3640" strokeWidth="5" strokeLinecap="round" />
        <path d="M98 58 L78 66" stroke="#2f3640" strokeWidth="5" strokeLinecap="round" />
        <circle cx="54" cy="74" r="9" fill="#fff" />
        <circle cx="86" cy="74" r="9" fill="#fff" />
        <circle cx="56" cy="76" r="4.5" fill="#2f3640" />
        <circle cx="84" cy="76" r="4.5" fill="#2f3640" />
        {/* Miệng răng nanh */}
        <path d="M48 98 Q70 112 92 98" stroke="#2f3640" strokeWidth="5" fill="#5a1e1e" strokeLinecap="round" />
        <path d="M56 100 L60 108 L64 102Z" fill="#fff" />
        <path d="M76 102 L80 108 L84 100Z" fill="#fff" />
      </motion.svg>
    </motion.div>
  )
}
