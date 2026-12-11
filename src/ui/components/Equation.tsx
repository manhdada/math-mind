import { AnimatePresence, motion } from 'framer-motion'
import { isShapeToken } from '../../math/shapes'
import { BLANK, type Token } from '../../math/types'
import { ShapeIcon } from './ShapeIcon'

interface Props {
  tokens: Token[]
  value: string
  status?: 'idle' | 'correct' | 'wrong' | 'revealed'
  /** Đáp án hiển thị khi đã lộ đáp án. */
  reveal?: string
  shake?: number
  /** 'sequence': hiển thị dãy số / dãy hình thành các ô. */
  layout?: 'sequence'
}

function Piece({ t, size }: { t: string; size: number }) {
  return isShapeToken(t) ? <ShapeIcon token={t} size={size} /> : <>{t}</>
}

/**
 * Hiển thị phép tính bằng ký hiệu toán chuẩn. Ô trống là một div (không phải input)
 * nên bàn phím hệ thống trên điện thoại không bao giờ bật lên.
 */
export function Equation({ tokens, value, status = 'idle', reveal, shake = 0, layout }: Props) {
  const seq = layout === 'sequence'
  const shapes = seq && tokens.some(isShapeToken)
  const long = !seq && tokens.join('').length > 14
  // Dãy dài xếp thành hai hàng đều nhau thay vì để rơi một ô lẻ xuống hàng dưới.
  const cols = tokens.length <= 7 ? tokens.length : Math.ceil(tokens.length / 2)
  const dense = seq && cols >= 7
  const iconSize = dense ? 30 : 36
  const shown = status === 'revealed' ? reveal : value
  return (
    <motion.div
      className={`equation ${long ? 'equation-long' : ''} ${seq ? 'equation-seq' : ''} ${shapes ? 'equation-shapes' : ''} ${dense ? 'seq-dense' : ''}`}
      style={seq ? { gridTemplateColumns: `repeat(${cols}, auto)` } : undefined}
      key={shake}
      animate={shake > 0 ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
      transition={{ duration: 0.4 }}
      aria-live="polite"
    >
      {tokens.map((t, i) =>
        t === BLANK ? (
          <span key={i} className={`blank blank-${status} ${seq ? 'seq-item' : ''}`} inputMode="none">
            <AnimatePresence mode="popLayout">
              <motion.span key={shown || 'empty'} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}>
                {shown ? <Piece t={shown} size={iconSize} /> : <span className="caret">?</span>}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : (
          <span key={i} className={seq ? 'seq-item' : /[+−×÷=<>]/.test(t) && t.length === 1 ? 'op' : 'num'}>
            <Piece t={t} size={iconSize} />
          </span>
        ),
      )}
    </motion.div>
  )
}
