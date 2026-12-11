import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { isBlank } from '../../math/build'
import { fmt } from '../../math/format'
import type { BuildStep, Method } from '../../math/types'
import { StepText } from './StepText'

/** Kết quả mỗi ô: đúng ngay, đúng lần hai, hay phải xem đáp án. */
export type StepMark = 'ok' | 'fixed' | 'shown'

interface Props {
  steps: BuildStep[]
  /** Bước đang điền; -1 khi đã xong (hiện toàn bộ). */
  active: number
  marks: (StepMark | undefined)[]
  input: string
  wrong?: boolean
  shake?: number
  compact?: boolean
}

/** Lời giải trẻ tự xây: các bước hiện dần, mỗi ô trống trẻ tự tính rồi điền. */
export function BuildSteps({ steps, active, marks, input, wrong = false, shake = 0, compact = false }: Props) {
  const activeRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [active])
  const visible = active < 0 ? steps : steps.slice(0, active + 1)
  return (
    <div className={`build-steps ${compact ? 'build-compact' : ''}`}>
      {visible.map((s, i) => {
        const isActive = i === active
        return (
          <motion.div
            key={i}
            ref={isActive ? activeRef : undefined}
            className={`build-step ${isActive ? 'build-active' : ''}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {isBlank(s) ? (
              <>
                <StepText text={s.before} />
                <motion.span
                  key={isActive ? `a${shake}` : 'done'}
                  className={`step-blank ${isActive ? (wrong ? 'step-wrong' : 'step-current') : `step-${marks[i] ?? 'ok'}`}`}
                  animate={isActive && shake > 0 ? { x: [0, -6, 6, -4, 4, 0] } : { scale: [0.9, 1] }}
                  transition={{ duration: 0.3 }}
                >
                  {isActive ? input || <span className="caret">?</span> : fmt(Number(s.answer))}
                </motion.span>
                {s.after && <StepText text={s.after} />}
              </>
            ) : (
              <StepText text={s.text} />
            )}
          </motion.div>
        )
      })}
    </div>
  )
}

/** Hai cách giải đặt cạnh nhau để so sánh. */
export function WayPanels({ panels, labels, best }: { panels: Method[]; labels: readonly string[]; best?: number }) {
  return (
    <div className="way-panels">
      {panels.map((p, i) => (
        <div key={i} className={`way-panel ${best === i ? 'way-best' : ''}`}>
          <div className="way-label">{labels[i]}</div>
          <div className="way-title">{p.title}</div>
          {p.steps.map((s, j) => (
            <p key={j}>
              <StepText text={s} />
            </p>
          ))}
        </div>
      ))}
    </div>
  )
}
