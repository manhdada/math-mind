import type { ReactNode } from 'react'
import { CONCAVE, HEART_PATH, parseCells, parseGeo, polyPoints, shapePoints, SYM_LINES, type Pt, type ShapeName, type SolidName } from '../../math/geometry'
import type { ShapeColor } from '../../math/shapes'

const FILL: Record<ShapeColor, string> = {
  red: '#eb3b5a',
  blue: '#3867d6',
  green: '#20bf6b',
  yellow: '#f7b731',
  purple: '#8854d0',
  orange: '#fa8231',
}
const LIGHT: Record<ShapeColor, string> = {
  red: '#ffd6dd',
  blue: '#d6e2ff',
  green: '#d3f5e2',
  yellow: '#fff0c7',
  purple: '#e8dcff',
  orange: '#ffe2cc',
}

const INK = '#2d3436'
const pts = (p: Pt[]) => p.map(([x, y]) => `${x},${y}`).join(' ')
const fillOf = (c?: string) => FILL[(c as ShapeColor) in FILL ? (c as ShapeColor) : 'blue']
const lightOf = (c?: string) => LIGHT[(c as ShapeColor) in LIGHT ? (c as ShapeColor) : 'blue']

function Label({ x, y, text, anchor = 'middle', size = 13 }: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end'; size?: number }) {
  if (!text) return null
  const q = text === '?'
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="middle" fontSize={q ? size + 3 : size} fontWeight={800} fill={q ? '#e84393' : INK} fontFamily="inherit">
      {text}
    </text>
  )
}

function Dots({ p }: { p: Pt[] }) {
  return (
    <>
      {p.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.6} fill={INK} />
      ))}
    </>
  )
}

function Shape({ name, variant, color }: { name: ShapeName; variant: number; color?: string }) {
  const common = { fill: fillOf(color), stroke: 'rgba(0,0,0,0.25)', strokeWidth: 2.5, strokeLinejoin: 'round' as const }
  if (name === 'circle') return <circle cx={50} cy={50} r={40} {...common} />
  if (name === 'heart') return <path d={HEART_PATH} {...common} />
  return <polygon points={pts(shapePoints(name, variant)!)} {...common} />
}

/** Đặt một nhãn bên ngoài cạnh PQ (xa trọng tâm c), cách cạnh một khoảng `off`. */
function sideLabel(p: Pt, q: Pt, c: Pt, text: string, off = 13, size = 13, key?: number) {
  const mx = (p[0] + q[0]) / 2
  const my = (p[1] + q[1]) / 2
  let nx = -(q[1] - p[1])
  let ny = q[0] - p[0]
  const l = Math.hypot(nx, ny) || 1
  nx /= l
  ny /= l
  if (nx * (mx - c[0]) + ny * (my - c[1]) < 0) {
    nx = -nx
    ny = -ny
  }
  return <Label key={key} x={mx + nx * off} y={my + ny * off} text={text} size={size} />
}

function Solid({ name, color }: { name: SolidName; color?: string }) {
  const f = fillOf(color)
  const stroke = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' as const }
  if (name === 'cube' || name === 'box') {
    const [w, h, dx, dy] = name === 'cube' ? [52, 52, 22, 18] : [66, 36, 20, 16]
    const x = (100 - w - dx) / 2
    const y = (100 - h + dy) / 2
    return (
      <>
        <polygon points={pts([[x, y], [x + dx, y - dy], [x + dx + w, y - dy], [x + w, y]])} fill={f} opacity={0.7} {...stroke} />
        <polygon points={pts([[x + w, y], [x + w + dx, y - dy], [x + w + dx, y - dy + h], [x + w, y + h]])} fill={f} opacity={0.9} {...stroke} />
        <rect x={x} y={y} width={w} height={h} fill={f} {...stroke} />
      </>
    )
  }
  if (name === 'cylinder') {
    return (
      <>
        <path d="M24 26 V76 A26 9 0 0 0 76 76 V26" fill={f} {...stroke} />
        <ellipse cx={50} cy={26} rx={26} ry={9} fill={f} opacity={0.75} {...stroke} />
      </>
    )
  }
  if (name === 'cone') {
    return (
      <>
        <path d="M50 10 L22 76 A28 9 0 0 0 78 76 Z" fill={f} {...stroke} />
        <path d="M22 76 A28 9 0 0 1 78 76" fill="none" stroke={INK} strokeWidth={1.5} strokeDasharray="4 4" />
      </>
    )
  }
  const id = `sph-${color ?? 'blue'}`
  return (
    <>
      <defs>
        <radialGradient id={id} cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.9} />
          <stop offset="35%" stopColor={f} />
          <stop offset="100%" stopColor={f} />
        </radialGradient>
      </defs>
      <circle cx={50} cy={50} r={38} fill={`url(#${id})`} {...stroke} />
      <path d="M12 50 A38 11 0 0 0 88 50" fill="none" stroke={INK} strokeWidth={1.5} />
      <path d="M12 50 A38 11 0 0 1 88 50" fill="none" stroke={INK} strokeWidth={1.2} strokeDasharray="4 4" />
    </>
  )
}

interface Drawn {
  vb: [number, number]
  body: ReactNode
}

function draw(kind: string, a: string[]): Drawn | null {
  switch (kind) {
    case 's':
      return { vb: [100, 100], body: <Shape name={a[0] as ShapeName} variant={Number(a[1])} color={a[2]} /> }
    case 'p': {
      const p = polyPoints(Number(a[0]), Number(a[1]))
      return {
        vb: [100, 100],
        body: (
          <>
            <polygon points={pts(p)} fill={lightOf(a[2])} stroke={fillOf(a[2])} strokeWidth={3} strokeLinejoin="round" />
            <Dots p={p} />
          </>
        ),
      }
    }
    case 'c': {
      const p = CONCAVE[a[0]]
      return {
        vb: [100, 100],
        body: (
          <>
            <polygon points={pts(p)} fill={lightOf(a[1])} stroke={fillOf(a[1])} strokeWidth={3} strokeLinejoin="round" />
            <Dots p={p} />
          </>
        ),
      }
    }
    case 'y': {
      const name = a[0] as ShapeName
      const line = Number(a[1])
      const l = line >= 0 ? SYM_LINES[name]?.[line] : undefined
      return {
        vb: [100, 100],
        body: (
          <>
            <Shape name={name} variant={0} color={a[2]} />
            {l && <line x1={l.p[0][0]} y1={l.p[0][1]} x2={l.p[1][0]} y2={l.p[1][1]} stroke={INK} strokeWidth={3} strokeDasharray="7 5" strokeLinecap="round" />}
          </>
        ),
      }
    }
    case 'a': {
      const deg = Number(a[0])
      const rot = Number(a[1])
      const c: Pt = [60, 52]
      const L = 46
      const dir = (t: number): Pt => [c[0] + L * Math.cos((-t * Math.PI) / 180), c[1] + L * Math.sin((-t * Math.PI) / 180)]
      const p1 = dir(rot)
      const p2 = dir(rot + deg)
      const r = 17
      const u1: Pt = [Math.cos((-rot * Math.PI) / 180), Math.sin((-rot * Math.PI) / 180)]
      const u2: Pt = [Math.cos((-(rot + deg) * Math.PI) / 180), Math.sin((-(rot + deg) * Math.PI) / 180)]
      // Cùng một kiểu cung cho mọi góc: không đánh dấu góc vuông để bé tự nhận ra.
      const mark = <path d={`M${c[0] + u1[0] * r} ${c[1] + u1[1] * r} A${r} ${r} 0 0 0 ${c[0] + u2[0] * r} ${c[1] + u2[1] * r}`} fill="none" stroke="#e84393" strokeWidth={2.5} />
      return {
        vb: [120, 104],
        body: (
          <>
            {mark}
            <polyline points={pts([p1, c, p2])} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={c[0]} cy={c[1]} r={4} fill={INK} />
          </>
        ),
      }
    }
    case 'r': {
      const [w, h] = [Number(a[0]), Number(a[1])]
      const [bottom, left, top, right] = [a[2] ?? '', a[3] ?? '', a[4] ?? '', a[5] ?? '']
      const s = Math.min(120 / w, 76 / h)
      const rw = Math.max(34, w * s)
      const rh = Math.max(30, h * s)
      const x = 110 - rw / 2
      const y = 66 - rh / 2
      return {
        vb: [220, 134],
        body: (
          <>
            <rect x={x} y={y} width={rw} height={rh} fill="#ffd3e8" stroke="#e84393" strokeWidth={3} />
            <Label x={110} y={y + rh + 14} text={bottom} />
            <Label x={x - 8} y={66} text={left} anchor="end" />
            <Label x={110} y={y - 13} text={top} />
            <Label x={x + rw + 8} y={66} text={right} anchor="start" />
          </>
        ),
      }
    }
    case 't': {
      const [ta, tb, tc] = [Number(a[0]), Number(a[1]), Number(a[2])]
      const ax = (ta * ta + tb * tb - tc * tc) / (2 * ta)
      const ay = Math.sqrt(Math.max(1, tb * tb - ax * ax))
      const raw: Pt[] = [[0, 0], [ta, 0], [ax, ay]]
      const xs = raw.map((p) => p[0])
      const minX = Math.min(...xs)
      const s = Math.min(130 / (Math.max(...xs) - minX), 84 / ay)
      const offX = 110 - ((Math.max(...xs) + minX) / 2) * s
      const P: Pt[] = raw.map(([px, py]) => [offX + px * s, 112 - py * s])
      const c: Pt = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3]
      return {
        vb: [220, 134],
        body: (
          <>
            <polygon points={pts(P)} fill="#ffd3e8" stroke="#e84393" strokeWidth={3} strokeLinejoin="round" />
            {sideLabel(P[0], P[1], c, a[3] ?? '', 13)}
            {sideLabel(P[0], P[2], c, a[4] ?? '', 22)}
            {sideLabel(P[1], P[2], c, a[5] ?? '', 22)}
          </>
        ),
      }
    }
    case 'n': {
      const n = Number(a[0])
      const P: Pt[] = Array.from({ length: n }, (_, i) => {
        const t = -Math.PI / 2 + (2 * Math.PI * i) / n
        return [80 + 44 * Math.cos(t), 64 + 44 * Math.sin(t)]
      })
      const size = n >= 7 ? 10 : 11
      return {
        vb: [160, 128],
        body: (
          <>
            <polygon points={pts(P)} fill="#ffd3e8" stroke="#e84393" strokeWidth={3} strokeLinejoin="round" />
            {P.map((p, i) => sideLabel(p, P[(i + 1) % n], [80, 64], a[1] ?? '', 14, size, i))}
          </>
        ),
      }
    }
    case 'g': {
      const [w, h] = [Number(a[0]), Number(a[1])]
      const cs = Math.min(140 / w, 96 / h, 26)
      const x0 = 80 - (w * cs) / 2
      const y0 = 56 - (h * cs) / 2
      return {
        vb: [160, 112],
        body: (
          <>
            {Array.from({ length: w * h }, (_, i) => (
              <rect key={i} x={x0 + (i % w) * cs} y={y0 + Math.floor(i / w) * cs} width={cs} height={cs} fill="#fd79a8" stroke="#fff" strokeWidth={2} />
            ))}
            <rect x={x0} y={y0} width={w * cs} height={h * cs} fill="none" stroke="#e84393" strokeWidth={2.5} />
          </>
        ),
      }
    }
    case 'L': {
      const [W, H, cw, ch, grid, labels] = a.slice(0, 6).map(Number)
      const u = a[6] ?? ''
      const cs = Math.min(150 / W, 92 / H)
      const x0 = 110 - (W * cs) / 2
      const y0 = 64 - (H * cs) / 2
      const X = (v: number) => x0 + v * cs
      const Y = (v: number) => y0 + v * cs
      const outline: Pt[] = [[X(0), Y(0)], [X(W - cw), Y(0)], [X(W - cw), Y(ch)], [X(W), Y(ch)], [X(W), Y(H)], [X(0), Y(H)]]
      const cells: ReactNode[] = []
      if (grid) {
        for (let r = 0; r < H; r++)
          for (let c = 0; c < W; c++) {
            if (r < ch && c >= W - cw) continue
            cells.push(<rect key={`${r}-${c}`} x={X(c)} y={Y(r)} width={cs} height={cs} fill="#fd79a8" stroke="#fff" strokeWidth={2} />)
          }
      }
      const t = (v: number) => (u ? `${v} ${u}` : String(v))
      return {
        vb: [220, 130],
        body: (
          <>
            {grid ? cells : <polygon points={pts(outline)} fill="#ffd3e8" />}
            <polygon points={pts(outline)} fill="none" stroke="#e84393" strokeWidth={3} strokeLinejoin="round" />
            {labels ? (
              <>
                <Label x={(X(0) + X(W)) / 2} y={Y(H) + 13} text={t(W)} size={12} />
                <Label x={X(0) - 6} y={(Y(0) + Y(H)) / 2} text={t(H)} anchor="end" size={12} />
                <Label x={(X(0) + X(W - cw)) / 2} y={Y(0) - 10} text={t(W - cw)} size={12} />
                <Label x={X(W) + 6} y={(Y(ch) + Y(H)) / 2} text={t(H - ch)} anchor="start" size={12} />
                <Label x={(X(W - cw) + X(W)) / 2} y={Y(ch) - 10} text={t(cw)} size={12} />
                <Label x={X(W - cw) - 5} y={(Y(0) + Y(ch)) / 2} text={t(ch)} anchor="end" size={12} />
              </>
            ) : null}
          </>
        ),
      }
    }
    case 'd':
      return { vb: [100, 100], body: <Solid name={a[0] as SolidName} color={a[1]} /> }
    case 'o': {
      const cells = parseCells(a[0])
      const cw = Math.max(...cells.map((c) => c[0])) + 1
      const chh = Math.max(...cells.map((c) => c[1])) + 1
      const cs = 18
      const x0 = 40 - (cw * cs) / 2
      const y0 = 40 - (chh * cs) / 2
      return {
        vb: [80, 80],
        body: (
          <>
            {cells.map(([x, y], i) => (
              <rect key={i} x={x0 + x * cs} y={y0 + y * cs} width={cs} height={cs} rx={2} fill={fillOf(a[1])} stroke="#fff" strokeWidth={2} />
            ))}
          </>
        ),
      }
    }
    case 'f': {
      const m = Number(a[0])
      const apex: Pt = [8 + (104 * Number(a[1] ?? 50)) / 100, 10]
      const cut = (a[2] ?? '').split('.').filter(Boolean).map(Number)
      const xs = cut.length === m ? cut.map((c) => 8 + (104 * c) / 100) : Array.from({ length: m }, (_, i) => 8 + (104 * (i + 1)) / (m + 1))
      return {
        vb: [120, 100],
        body: (
          <>
            <polygon points={pts([apex, [8, 92], [112, 92]])} fill={lightOf(a[3] ?? 'red')} stroke={fillOf(a[3] ?? 'red')} strokeWidth={3} strokeLinejoin="round" />
            {xs.map((x, i) => (
              <line key={i} x1={apex[0]} y1={apex[1]} x2={x} y2={92} stroke={fillOf(a[3] ?? 'red')} strokeWidth={2.5} />
            ))}
          </>
        ),
      }
    }
    case 'k': {
      const n = Number(a[0])
      const vert = a[1] === 'v'
      const cut = (a[2] ?? '').split('.').filter(Boolean).map(Number)
      const fr = cut.length === n - 1 ? cut.map((c) => c / 100) : Array.from({ length: n - 1 }, (_, i) => (i + 1) / n)
      const [x, y, w, h] = vert ? [40, 4, 40, 112] : [6, 20, 108, 40]
      return {
        vb: vert ? [120, 120] : [120, 80],
        body: (
          <>
            <rect x={x} y={y} width={w} height={h} fill={lightOf(a[3] ?? 'red')} stroke={fillOf(a[3] ?? 'red')} strokeWidth={3} />
            {fr.map((f, i) =>
              vert ? (
                <line key={i} x1={x} y1={y + h * f} x2={x + w} y2={y + h * f} stroke={fillOf(a[3] ?? 'red')} strokeWidth={2.5} />
              ) : (
                <line key={i} x1={x + w * f} y1={y} x2={x + w * f} y2={y + h} stroke={fillOf(a[3] ?? 'red')} strokeWidth={2.5} />
              ),
            )}
          </>
        ),
      }
    }
    case 'q': {
      const [cols, rows] = [Number(a[0]), Number(a[1])]
      const cs = 24
      const w = cols * cs + 8
      const h = rows * cs + 8
      return {
        vb: [w, h],
        body: (
          <>
            <rect x={4} y={4} width={cols * cs} height={rows * cs} fill={lightOf(a[2] ?? 'red')} />
            {Array.from({ length: cols + 1 }, (_, i) => (
              <line key={`v${i}`} x1={4 + i * cs} y1={4} x2={4 + i * cs} y2={4 + rows * cs} stroke={fillOf(a[2] ?? 'red')} strokeWidth={2.5} />
            ))}
            {Array.from({ length: rows + 1 }, (_, i) => (
              <line key={`h${i}`} x1={4} y1={4 + i * cs} x2={4 + cols * cs} y2={4 + i * cs} stroke={fillOf(a[2] ?? 'red')} strokeWidth={2.5} />
            ))}
          </>
        ),
      }
    }
  }
  return null
}

const KIND_NAMES: Record<string, string> = { a: 'góc', d: 'hình khối', o: 'hình ghép ô vuông' }

/** Vẽ một hình học (token "{g:...}") bằng SVG. `size` là chiều cao hiển thị (px). */
export function GeoFigure({ token, size = 120 }: { token: string; size?: number }) {
  const g = parseGeo(token)
  const d = g && draw(g.kind, g.args)
  if (!g || !d) return <>{token}</>
  const [w, h] = d.vb
  return (
    <svg className="geo-figure" viewBox={`0 0 ${w} ${h}`} height={size} width={(size * w) / h} role="img" aria-label={KIND_NAMES[g.kind] ?? 'hình'}>
      {d.body}
    </svg>
  )
}
