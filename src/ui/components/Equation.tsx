import { AnimatePresence, motion } from 'framer-motion'
import { BLANK, type Token } from '../../math/types'

interface Props {
  tokens: Token[]
  value: string
  status?: 'idle' | 'correct' | 'wrong' | 'revealed'
  /** Đáp án hiển thị khi đã lộ đáp án. */
  reveal?: string
  shake?: number
}

/**
 * Hiển thị phép tính bằng ký hiệu toán chuẩn. Ô trống là một div (không phải input)
 * nên bàn phím hệ thống trên điện thoại không bao giờ bật lên.
 */
export function Equation({ tokens, value, status = 'idle', reveal, shake = 0 }: Props) {
  const long = tokens.join('').length > 14
  return (
    <motion.div
      className={`equation ${long ? 'equation-long' : ''}`}
      key={shake}
      animate={shake > 0 ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
      transition={{ duration: 0.4 }}
      aria-live="polite"
    >
      {tokens.map((t, i) =>
        t === BLANK ? (
          <span key={i} className={`blank blank-${status}`} inputMode="none">
            <AnimatePresence mode="popLayout">
              <motion.span
                key={(status === 'revealed' ? reveal : value) || 'empty'}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
              >
                {status === 'revealed' ? reveal : value || <span className="caret">?</span>}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : (
          <span key={i} className={/[+−×÷=<>]/.test(t) && t.length === 1 ? 'op' : 'num'}>
            {t}
          </span>
        ),
      )}
    </motion.div>
  )
}
