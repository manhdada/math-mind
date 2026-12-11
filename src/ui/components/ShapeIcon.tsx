import { shapeName } from '../../content/vi-pattern'
import { parseShape, type ShapeColor } from '../../math/shapes'

const FILL: Record<ShapeColor, string> = {
  red: '#eb3b5a',
  blue: '#3867d6',
  green: '#20bf6b',
  yellow: '#f7b731',
  purple: '#8854d0',
  orange: '#fa8231',
}

/** Ngôi sao 5 cánh trong khung 40×40. */
const STAR = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 === 0 ? 17 : 7.5
  const a = (Math.PI / 5) * i - Math.PI / 2
  return `${(20 + r * Math.cos(a)).toFixed(1)},${(21.5 + r * Math.sin(a)).toFixed(1)}`
}).join(' ')

/** Vẽ một hình (token dạng "@circle-red") bằng SVG để hiển thị giống nhau trên mọi thiết bị. */
export function ShapeIcon({ token, size = 36 }: { token: string; size?: number }) {
  const s = parseShape(token)
  if (!s) return <>{token}</>
  const fill = FILL[s.color]
  const common = { fill, stroke: 'rgba(0,0,0,0.18)', strokeWidth: 2, strokeLinejoin: 'round' as const }
  return (
    <svg className="shape-icon" viewBox="0 0 40 40" width={size} height={size} role="img" aria-label={shapeName(token)}>
      {s.shape === 'circle' && <circle cx="20" cy="20" r="16" {...common} />}
      {s.shape === 'square' && <rect x="5" y="5" width="30" height="30" rx="5" {...common} />}
      {s.shape === 'triangle' && <path d="M20 4 L37 34 H3 Z" {...common} />}
      {s.shape === 'star' && <polygon points={STAR} {...common} />}
      {s.shape === 'heart' && <path d="M20 35 C6 25 2 17 6 10 C10 4 18 5 20 11 C22 5 30 4 34 10 C38 17 34 25 20 35 Z" {...common} />}
    </svg>
  )
}
