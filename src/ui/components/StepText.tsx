import { Fragment } from 'react'

/**
 * Hiển thị một bước giải. Số trong [[ ]] là số đang được tách/chuyển,
 * được tô màu nổi bật để bé dễ theo dõi; ✓ màu xanh, ✗ màu đỏ.
 */
export function StepText({ text }: { text: string }) {
  const parts = text.split(/(\[\[.+?\]\]|✓|✗)/)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('[[') && p.endsWith(']]')) {
          return (
            <mark key={i} className="hl">
              {p.slice(2, -2)}
            </mark>
          )
        }
        if (p === '✓') return <span key={i} className="mark-ok">✓</span>
        if (p === '✗') return <span key={i} className="mark-bad">✗</span>
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}
