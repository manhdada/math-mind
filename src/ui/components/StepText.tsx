import { Fragment, type ReactNode } from 'react'
import { GEO_TOKEN, isGeoToken } from '../../math/geometry'
import { SHAPE_TOKEN } from '../../math/shapes'
import { GeoFigure } from './GeoFigure'
import { ShapeIcon } from './ShapeIcon'

// Token hình quy luật ("@circle-red") và hình học ("{g:...}"), không có nhóm bắt con.
const SHAPE_PLAIN = SHAPE_TOKEN.source.replace(/\((?!\?)/g, '(?:')
const TOKEN_SPLIT = new RegExp(`(${SHAPE_PLAIN}|${GEO_TOKEN.source})`, 'g')
const SHAPE_ONLY = new RegExp(`^${SHAPE_TOKEN.source}$`)

/** Hiển thị chữ, thay các token hình (ví dụ "@circle-red") bằng hình vẽ. */
export function TokenText({ text, size = 26 }: { text: string; size?: number }) {
  return <>{renderShapes(text, size)}</>
}

function renderShapes(text: string, size: number): ReactNode[] {
  const out: ReactNode[] = []
  const parts = text.split(TOKEN_SPLIT)
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]
    if (SHAPE_ONLY.test(p)) {
      out.push(<ShapeIcon key={i} token={p} size={size} />)
    } else if (isGeoToken(p)) {
      out.push(<GeoFigure key={i} token={p} size={Math.round(size * 1.5)} />)
    } else if (p) {
      out.push(<Fragment key={i}>{p}</Fragment>)
    }
  }
  return out
}

/**
 * Hiển thị một bước giải. Phần trong [[ ]] là số / hình đang được tách, chuyển hoặc so sánh,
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
              <TokenText text={p.slice(2, -2)} />
            </mark>
          )
        }
        if (p === '✓')
          return (
            <span key={i} className="mark-ok">
              ✓
            </span>
          )
        if (p === '✗')
          return (
            <span key={i} className="mark-bad">
              ✗
            </span>
          )
        return <TokenText key={i} text={p} />
      })}
    </>
  )
}
